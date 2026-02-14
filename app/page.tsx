import { UserProfile } from '@/components/UserProfile';
import { DeviceCard } from '@/components/DeviceCard';
import { PerformanceOverview } from '@/components/PerformanceOverview';
import { ActivityRings } from '@/components/ActivityRings';
import { HeartRateChart } from '@/components/HeartRateChart';
import { PersonalRecords } from '@/components/PersonalRecords';
import {
  userProfile as mockUserProfile,
  performanceData as mockPerformanceData,
  activityData as mockActivityData,
  heartRateData as mockHeartRateData,
  personalRecords,
} from '@/lib/data';
import {
  fetchLatestHealthData,
  transformHeartRateData,
  transformActivityData,
  transformPerformanceData,
  getStepCount,
  getTotalCalories,
} from '@/lib/health-data';

export const revalidate = 300; // Revalidate every 5 minutes

export default async function HomePage() {
  // Fetch real data from Supabase (Health Auto Export)
  const { metrics, error } = await fetchLatestHealthData();
  const hasRealData = !error && metrics.length > 0;

  // Use real data if available, otherwise fall back to mock data
  const heartRateData = hasRealData
    ? transformHeartRateData(metrics)
    : mockHeartRateData;

  const activityData = hasRealData
    ? transformActivityData(metrics)
    : mockActivityData;

  const performanceData = hasRealData
    ? transformPerformanceData(metrics)
    : mockPerformanceData;

  // Merge real step/calorie data into the user profile if available
  const userProfile = { ...mockUserProfile };
  if (hasRealData) {
    const steps = getStepCount(metrics);
    const calories = getTotalCalories(metrics);
    if (steps != null || calories != null) {
      userProfile.stats = {
        ...userProfile.stats,
        ...(steps != null && { steps }),
        ...(calories != null && { calories }),
      };
    }
  }

  // Use mock performance data as fallback if API returned empty
  const displayPerformance =
    performanceData.length > 0 ? performanceData : mockPerformanceData;
  const displayActivity =
    activityData.length > 0 ? activityData : mockActivityData;
  const displayHeartRate =
    heartRateData.length > 0 ? heartRateData : mockHeartRateData;

  const primaryDevice =
    userProfile.devices.find((d) => d.isPrimary) || userProfile.devices[0];

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl p-6 space-y-6">
        {/* Data Source Indicator */}
        {hasRealData ? (
          <div className="flex items-center gap-2 text-sm text-emerald-600">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500" />
            Health Auto Export connected via Supabase
          </div>
        ) : (
          <div className="flex items-center gap-2 text-sm text-amber-600">
            <span className="inline-block w-2 h-2 rounded-full bg-amber-400" />
            Using sample data — waiting for Health Auto Export sync
          </div>
        )}

        {/* User Profile & Device */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <UserProfile profile={userProfile} />
          </div>
          <div className="lg:col-span-2">
            {primaryDevice && <DeviceCard device={primaryDevice} />}
          </div>
        </div>

        {/* Performance Overview */}
        <PerformanceOverview metrics={displayPerformance} />

        {/* Activity Rings & Heart Rate */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ActivityRings
            rings={displayActivity.map((a) => ({
              label: a.label,
              value: a.value,
              goal: a.goal,
              unit: a.unit,
              color: a.color,
            }))}
          />
          <HeartRateChart
            data={displayHeartRate.map((h) => ({
              time: h.timestamp,
              bpm: h.bpm,
            }))}
          />
        </div>

        {/* Personal Records */}
        <PersonalRecords
          records={personalRecords.map((r) => ({
            id: r.id,
            title: r.metric,
            description: r.context,
            achievedAt: r.achievedOn,
            value: r.value,
            unit: r.unit,
          }))}
        />
      </div>
    </div>
  );
}
