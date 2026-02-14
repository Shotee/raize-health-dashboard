/**
 * Types for Health Auto Export REST API JSON format.
 * Ref: https://github.com/Lybron/health-auto-export/wiki/API-Export---JSON-Format
 */

export interface HealthAutoExportPayload {
  data: {
    metrics?: HealthMetric[];
    workouts?: Workout[];
  };
}

export interface HealthMetric {
  name: string;
  units: string;
  data: HealthMetricDataPoint[];
}

export interface HealthMetricDataPoint {
  date: string;
  qty?: number;
  // Heart rate specific
  Avg?: number;
  Min?: number;
  Max?: number;
  // Sleep specific
  asleep?: number;
  core?: number;
  deep?: number;
  rem?: number;
  sleepStart?: string;
  sleepEnd?: string;
  inBed?: number;
  // Blood pressure specific
  systolic?: number;
  diastolic?: number;
}

export interface Workout {
  id?: string;
  name: string;
  start: string;
  end: string;
  duration?: number;
  activeEnergyBurned?: MetricValue;
  distance?: MetricValue;
  stepCount?: MetricValue;
  heartRateData?: WorkoutHeartRatePoint[];
  route?: RoutePoint[];
}

export interface MetricValue {
  qty: number;
  units: string;
}

export interface WorkoutHeartRatePoint {
  date: string;
  qty: number;
  units: string;
}

export interface RoutePoint {
  lat: number;
  lon: number;
  altitude: number;
  timestamp: string;
}

/**
 * Known metric names from Health Auto Export.
 */
export const METRIC_NAMES = {
  HEART_RATE: "heart_rate",
  RESTING_HEART_RATE: "resting_heart_rate",
  HEART_RATE_VARIABILITY: "heart_rate_variability_sdnn",
  VO2_MAX: "vo2_max",
  STEP_COUNT: "step_count",
  ACTIVE_ENERGY: "active_energy",
  BASAL_ENERGY: "basal_energy_burned",
  EXERCISE_TIME: "apple_exercise_time",
  STAND_HOUR: "apple_stand_hour",
  STAND_TIME: "apple_stand_time",
  WALKING_HEART_RATE_AVG: "walking_heart_rate_average",
  SLEEP_ANALYSIS: "sleep_analysis",
} as const;
