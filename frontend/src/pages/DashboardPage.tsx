import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useAsync } from '../hooks';
import { analyticsService } from '../services/analyticsService';
import { StatCard, Card, ProgressBar, EmptyState, BadgePill, LoadingSpinner } from '../components/ui/LoadingSpinner';
import { WeeklyChart } from '../components/charts/WeeklyChart';
import { CategoryPieChart } from '../components/charts/CategoryPieChart';
import { formatCO2, getSustainabilityLabel, CATEGORY_COLORS, CATEGORY_LABELS, CATEGORY_ICONS } from '../utils/carbonCalculator';

export default function DashboardPage() {
  const { user } = useAuth();
  const { data: stats, loading, error, refetch } = useAsync(() => analyticsService.getDashboard(), []);
  const { data: weeklyChart } = useAsync(() => analyticsService.getWeekly(), []);

  const sustainabilityInfo = useMemo(
    () => stats ? getSustainabilityLabel(stats.sustainability_score) : null,
    [stats]
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        icon="⚠️"
        title="Failed to load dashboard"
        description={error}
        action={<button onClick={refetch} className="text-primary-600 hover:underline text-sm font-medium">Try again</button>}
      />
    );
  }

  const greeting = (() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  })();

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {greeting}, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-muted-foreground mt-1">
            Here's your carbon footprint overview
          </p>
        </div>
        <Link
          to="/calculator"
          className="flex-shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-600 text-white text-sm font-semibold hover:bg-primary-700 transition-colors shadow-sm"
        >
          <span aria-hidden="true">➕</span>
          Log Activity
        </Link>
      </div>

      {!stats || stats.total_co2_kg === 0 ? (
        <EmptyState
          icon="🌱"
          title="Start tracking your footprint"
          description="Log your first activity to see your carbon footprint stats and personalized recommendations."
          action={
            <Link
              to="/calculator"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary-600 text-white font-semibold hover:bg-primary-700 transition-colors"
            >
              Log First Activity
            </Link>
          }
        />
      ) : (
        <>
          {/* Stats grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Total CO₂"
              value={formatCO2(stats.total_co2_kg)}
              icon="🌍"
              color="#16A34A"
            />
            <StatCard
              label="This Month"
              value={formatCO2(stats.monthly_co2_kg)}
              icon="📅"
              color="#0EA5E9"
              trend={-stats.reduction_vs_last_month}
            />
            <StatCard
              label="This Week"
              value={formatCO2(stats.weekly_co2_kg)}
              icon="📊"
              color="#F59E0B"
            />
            <StatCard
              label="Daily Average"
              value={formatCO2(stats.daily_average_kg)}
              icon="⚡"
              color="#8B5CF6"
            />
          </div>

          {/* Sustainability score + streak */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Sustainability score */}
            <Card className="p-5 lg:col-span-1">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-foreground">Eco Score</h2>
                {sustainabilityInfo && (
                  <BadgePill label={sustainabilityInfo.label} color={sustainabilityInfo.color} />
                )}
              </div>
              <div className="relative w-32 h-32 mx-auto mb-4">
                <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90" aria-hidden="true">
                  <circle cx="18" cy="18" r="16" fill="none" stroke="currentColor" strokeWidth="3" className="text-muted" />
                  <circle
                    cx="18" cy="18" r="16" fill="none"
                    stroke={sustainabilityInfo?.color ?? '#16A34A'}
                    strokeWidth="3"
                    strokeDasharray={`${(stats.sustainability_score / 100) * 100.53} 100.53`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold text-foreground">{stats.sustainability_score}</span>
                  <span className="text-xs text-muted-foreground">/100</span>
                </div>
              </div>
              <div className="text-center space-y-1">
                <p className="text-sm text-muted-foreground">
                  {stats.sustainability_score >= 60
                    ? 'Great work keeping emissions low!'
                    : 'Check recommendations to improve'}
                </p>
              </div>
            </Card>

            {/* Goal + streak */}
            <Card className="p-5 lg:col-span-2">
              <h2 className="font-semibold text-foreground mb-4">Monthly Goal & Streak</h2>
              <div className="space-y-5">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-muted-foreground">Monthly target: {formatCO2(stats.goal_monthly_kg)}</span>
                    <span className="font-medium text-foreground">{formatCO2(stats.monthly_co2_kg)} used</span>
                  </div>
                  <ProgressBar
                    value={stats.monthly_co2_kg}
                    max={stats.goal_monthly_kg}
                    color={stats.goal_progress_percent > 90 ? '#EF4444' : stats.goal_progress_percent > 70 ? '#F59E0B' : '#16A34A'}
                  />
                  <p className="text-xs text-muted-foreground mt-1.5">
                    {stats.goal_progress_percent <= 100
                      ? `${100 - stats.goal_progress_percent}% of monthly budget remaining`
                      : `${stats.goal_progress_percent - 100}% over monthly goal`}
                  </p>
                </div>

                <div className="flex items-center gap-4 pt-2 border-t border-border">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl" aria-hidden="true">🔥</span>
                    <div>
                      <p className="text-xl font-bold text-foreground">{stats.streak_days}</p>
                      <p className="text-xs text-muted-foreground">day streak</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl" aria-hidden="true">⭐</span>
                    <div>
                      <p className="text-xl font-bold text-foreground">{stats.points}</p>
                      <p className="text-xs text-muted-foreground">total points</p>
                    </div>
                  </div>
                  {stats.reduction_vs_last_month > 0 && (
                    <div className="flex items-center gap-2 ml-auto">
                      <span className="text-2xl" aria-hidden="true">📉</span>
                      <div>
                        <p className="text-xl font-bold text-green-600">-{stats.reduction_vs_last_month}%</p>
                        <p className="text-xs text-muted-foreground">vs last month</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="p-5 lg:col-span-2">
              <h2 className="font-semibold text-foreground mb-4">Weekly Emissions</h2>
              {weeklyChart ? (
                <WeeklyChart data={weeklyChart} />
              ) : (
                <div className="h-48 flex items-center justify-center">
                  <LoadingSpinner />
                </div>
              )}
            </Card>

            <Card className="p-5">
              <h2 className="font-semibold text-foreground mb-4">Breakdown</h2>
              {stats.category_breakdown.length > 0 ? (
                <CategoryPieChart data={stats.category_breakdown} />
              ) : (
                <EmptyState icon="📊" title="No data yet" />
              )}
            </Card>
          </div>

          {/* Category breakdown list */}
          {stats.category_breakdown.length > 0 && (
            <Card className="p-5">
              <h2 className="font-semibold text-foreground mb-4">Emissions by Category (This Month)</h2>
              <div className="space-y-3">
                {stats.category_breakdown.map(cat => (
                  <div key={cat.category} className="flex items-center gap-3">
                    <span className="text-lg w-8 text-center" aria-hidden="true">
                      {CATEGORY_ICONS[cat.category]}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium text-foreground capitalize">
                          {CATEGORY_LABELS[cat.category] ?? cat.category}
                        </span>
                        <span className="text-muted-foreground">{formatCO2(cat.co2_kg)}</span>
                      </div>
                      <ProgressBar
                        value={cat.percentage}
                        max={100}
                        color={CATEGORY_COLORS[cat.category]}
                      />
                    </div>
                    <span className="text-sm font-semibold text-muted-foreground w-10 text-right">
                      {cat.percentage}%
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
