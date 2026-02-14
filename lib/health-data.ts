import { supabase } from "./supabase";
import type {
  HealthMetric,
  HealthMetricDataPoint,
} from "@/types/health-auto-export";
import { METRIC_NAMES } from "@/types/health-auto-export";
import type {
  HeartRatePoint,
  HeartRateZone,
  ActivityMetric,
  PerformanceMetric,
} from "@/types";

/**
 * Fetch the latest health data payload from Supabase.
 */
export async function fetchLatestHealthData(): Promise<{
  metrics: HealthMetric[];
  error: string | null;
}> {
  const { data, error } = await supabase
    .from("health_data")
    .select("payload")
    .order("received_at", { ascending: false })
    .limit(1)
    .single();

  if (error || !data) {
    return { metrics: [], error: error?.message ?? "No data found" };
  }

  return {
    metrics: data.payload?.metrics ?? [],
    error: null,
  };
}

/**
 * Find a metric by name from the Health Auto Export payload.
 */
function findMetric(
  metrics: HealthMetric[],
  name: string
): HealthMetric | undefined {
  return metrics.find((m) => m.name === name);
}

/**
 * Get the latest value from a metric's data array.
 */
function getLatestValue(metric: HealthMetric | undefined): number | null {
  if (!metric?.data?.length) return null;
  const sorted = [...metric.data].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  return sorted[0].qty ?? sorted[0].Avg ?? null;
}

/**
 * Classify heart rate into zones.
 */
function classifyHeartRateZone(bpm: number): HeartRateZone {
  if (bpm < 60) return "resting";
  if (bpm < 120) return "fat-burn";
  if (bpm < 150) return "cardio";
  return "peak";
}

/**
 * Transform Health Auto Export heart rate data to dashboard format.
 */
export function transformHeartRateData(
  metrics: HealthMetric[]
): HeartRatePoint[] {
  const heartRate = findMetric(metrics, METRIC_NAMES.HEART_RATE);
  if (!heartRate?.data?.length) return [];

  return heartRate.data
    .filter((d) => d.Avg != null || d.qty != null)
    .map((d) => {
      const bpm = d.Avg ?? d.qty ?? 0;
      return {
        timestamp: d.date,
        bpm,
        zone: classifyHeartRateZone(bpm),
      };
    })
    .sort(
      (a, b) =>
        new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );
}

/**
 * Transform Health Auto Export data to activity metrics for the dashboard.
 */
export function transformActivityData(
  metrics: HealthMetric[]
): ActivityMetric[] {
  const steps = getLatestValue(
    findMetric(metrics, METRIC_NAMES.STEP_COUNT)
  );
  const activeEnergy = getLatestValue(
    findMetric(metrics, METRIC_NAMES.ACTIVE_ENERGY)
  );
  const exerciseTime = getLatestValue(
    findMetric(metrics, METRIC_NAMES.EXERCISE_TIME)
  );
  const standHours = getLatestValue(
    findMetric(metrics, METRIC_NAMES.STAND_HOUR)
  );

  const result: ActivityMetric[] = [];

  if (activeEnergy != null) {
    result.push({
      id: "move",
      label: "Move",
      value: Math.round(activeEnergy),
      goal: 700,
      unit: "kcal",
      color: "#ef4444",
    });
  }

  if (exerciseTime != null) {
    result.push({
      id: "exercise",
      label: "Exercise",
      value: Math.round(exerciseTime),
      goal: 45,
      unit: "min",
      color: "#22c55e",
    });
  }

  if (standHours != null) {
    result.push({
      id: "stand",
      label: "Stand",
      value: Math.round(standHours),
      goal: 12,
      unit: "hrs",
      color: "#0ea5e9",
    });
  }

  return result;
}

/**
 * Transform Health Auto Export data to performance metrics.
 */
export function transformPerformanceData(
  metrics: HealthMetric[]
): PerformanceMetric[] {
  const result: PerformanceMetric[] = [];

  const vo2Max = getLatestValue(findMetric(metrics, METRIC_NAMES.VO2_MAX));
  if (vo2Max != null) {
    result.push({
      id: "vo2max",
      label: "VO2 Max",
      value: vo2Max,
      unit: "ml/kg/min",
      change: 0,
      trend: "flat",
    });
  }

  const hrv = getLatestValue(
    findMetric(metrics, METRIC_NAMES.HEART_RATE_VARIABILITY)
  );
  if (hrv != null) {
    result.push({
      id: "hrv",
      label: "HRV",
      value: Math.round(hrv),
      unit: "ms",
      change: 0,
      trend: "flat",
      target: 70,
    });
  }

  const restingHR = getLatestValue(
    findMetric(metrics, METRIC_NAMES.RESTING_HEART_RATE)
  );
  if (restingHR != null) {
    result.push({
      id: "resting_hr",
      label: "Resting HR",
      value: Math.round(restingHR),
      unit: "bpm",
      change: 0,
      trend: "flat",
    });
  }

  return result;
}

/**
 * Get total steps from health data.
 */
export function getStepCount(metrics: HealthMetric[]): number | null {
  return getLatestValue(findMetric(metrics, METRIC_NAMES.STEP_COUNT));
}

/**
 * Get total calories (active + basal).
 */
export function getTotalCalories(metrics: HealthMetric[]): number | null {
  const active = getLatestValue(
    findMetric(metrics, METRIC_NAMES.ACTIVE_ENERGY)
  );
  const basal = getLatestValue(
    findMetric(metrics, METRIC_NAMES.BASAL_ENERGY)
  );
  if (active == null && basal == null) return null;
  return Math.round((active ?? 0) + (basal ?? 0));
}
