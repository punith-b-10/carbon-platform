import { useState } from 'react';
import { useAsync } from '../hooks';
import { analyticsService } from '../services/analyticsService';
import { emissionsService } from '../services/emissionsService';
import { Card, LoadingSpinner, EmptyState, Button } from '../components/ui/LoadingSpinner';
import { WeeklyChart, MonthlyChart, TrendChart } from '../components/charts/WeeklyChart';
import { formatCO2, CATEGORY_COLORS, CATEGORY_LABELS, CATEGORY_ICONS } from '../utils/carbonCalculator';
import { formatRelativeDate } from '../utils';
import { useToast } from '../contexts/ToastContext';

type Tab = 'weekly' | 'monthly' | 'history';

export default function ProgressPage() {
  const [tab, setTab] = useState<Tab>('weekly');
  const { toast } = useToast();

  const { data: weekly, loading: weeklyLoading } = useAsync(() => analyticsService.getWeekly(), []);
  const { data: monthly, loading: monthlyLoading } = useAsync(() => analyticsService.getMonthly(), []);
  const {
    data: historyData,
    loading: historyLoading,
    refetch: refetchHistory,
  } = useAsync(() => emissionsService.getAll({ limit: 50 }), []);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this log entry?')) return;
    try {
      await emissionsService.delete(id);
      toast('success', 'Log deleted');
      refetchHistory();
    } catch {
      toast('error', 'Failed to delete log');
    }
  };

  const tabs: { value: Tab; label: string }[] = [
    { value: 'weekly', label: 'Weekly' },
    { value: 'monthly', label: 'Monthly' },
    { value: 'history', label: 'History' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Progress</h1>
        <p className="text-muted-foreground mt-1">Track your emissions over time</p>
      </div>

      {/* Tab nav */}
      <div className="flex gap-1 p-1 bg-muted rounded-xl w-fit" role="tablist" aria-label="Progress views">
        {tabs.map(t => (
          <button
            key={t.value}
            role="tab"
            aria-selected={tab === t.value}
            onClick={() => setTab(t.value)}
            className={`
              px-4 py-2 rounded-lg text-sm font-medium transition-all
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500
              ${tab === t.value
                ? 'bg-white dark:bg-gray-800 text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'}
            `}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Weekly tab */}
      {tab === 'weekly' && (
        <div className="space-y-4" role="tabpanel" aria-label="Weekly chart">
          <Card className="p-5">
            <h2 className="font-semibold text-foreground mb-4">Last 7 Days — Stacked by Category</h2>
            {weeklyLoading ? (
              <div className="h-56 flex items-center justify-center"><LoadingSpinner /></div>
            ) : weekly && weekly.some(d => d.co2_kg > 0) ? (
              <TrendChart data={weekly} />
            ) : (
              <EmptyState icon="📊" title="No data this week" description="Start logging activities to see your weekly trend." />
            )}
          </Card>

          <Card className="p-5">
            <h2 className="font-semibold text-foreground mb-4">Total CO₂ per Day</h2>
            {weeklyLoading ? (
              <div className="h-48 flex items-center justify-center"><LoadingSpinner /></div>
            ) : weekly ? (
              <WeeklyChart data={weekly} />
            ) : null}
          </Card>

          {/* Daily summary table */}
          {weekly && (
            <Card className="p-5">
              <h2 className="font-semibold text-foreground mb-4">Daily Summary</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm" aria-label="Daily CO₂ emissions summary">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-2 pr-4 text-muted-foreground font-medium">Day</th>
                      <th className="text-right py-2 px-4 text-muted-foreground font-medium">Transport</th>
                      <th className="text-right py-2 px-4 text-muted-foreground font-medium">Energy</th>
                      <th className="text-right py-2 px-4 text-muted-foreground font-medium">Food</th>
                      <th className="text-right py-2 pl-4 text-muted-foreground font-medium">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {weekly.map(d => (
                      <tr key={d.date} className="border-b border-border last:border-0">
                        <td className="py-2 pr-4 text-foreground">
                          {new Date(d.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}
                        </td>
                        <td className="text-right py-2 px-4 text-muted-foreground">{d.transportation ? formatCO2(d.transportation) : '—'}</td>
                        <td className="text-right py-2 px-4 text-muted-foreground">{d.energy ? formatCO2(d.energy) : '—'}</td>
                        <td className="text-right py-2 px-4 text-muted-foreground">{d.food ? formatCO2(d.food) : '—'}</td>
                        <td className="text-right py-2 pl-4 font-semibold text-foreground">{d.co2_kg ? formatCO2(d.co2_kg) : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </div>
      )}

      {/* Monthly tab */}
      {tab === 'monthly' && (
        <div className="space-y-4" role="tabpanel" aria-label="Monthly chart">
          <Card className="p-5">
            <h2 className="font-semibold text-foreground mb-4">Monthly Emissions by Category</h2>
            {monthlyLoading ? (
              <div className="h-64 flex items-center justify-center"><LoadingSpinner /></div>
            ) : monthly && monthly.length > 0 ? (
              <MonthlyChart data={monthly} />
            ) : (
              <EmptyState icon="📅" title="No monthly data yet" description="Keep logging to see monthly trends." />
            )}
          </Card>

          {monthly && monthly.length > 0 && (
            <Card className="p-5">
              <h2 className="font-semibold text-foreground mb-4">Monthly Summary</h2>
              <div className="space-y-3">
                {monthly.slice(-6).reverse().map(m => (
                  <div key={m.month} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                    <span className="text-sm font-medium text-foreground">
                      {new Date(m.month + '-01').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
                    </span>
                    <span className="text-sm font-bold text-foreground">{formatCO2(m.co2_kg)}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}

      {/* History tab */}
      {tab === 'history' && (
        <div role="tabpanel" aria-label="Activity history">
          <Card className="p-5">
            <h2 className="font-semibold text-foreground mb-4">Activity Log</h2>
            {historyLoading ? (
              <div className="h-48 flex items-center justify-center"><LoadingSpinner /></div>
            ) : !historyData || historyData.items.length === 0 ? (
              <EmptyState icon="📋" title="No activity logs" description="Start logging activities to see your history." />
            ) : (
              <div className="space-y-2" aria-label="Activity log entries">
                {historyData.items.map(log => (
                  <div
                    key={log.id}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors group"
                  >
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
                      style={{ backgroundColor: `${CATEGORY_COLORS[log.category]}15` }}
                      aria-hidden="true"
                    >
                      {CATEGORY_ICONS[log.category]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-foreground capitalize truncate">
                          {log.activity.replace(/_/g, ' ')}
                        </p>
                        <span
                          className="text-xs px-1.5 py-0.5 rounded-md"
                          style={{ backgroundColor: `${CATEGORY_COLORS[log.category]}15`, color: CATEGORY_COLORS[log.category] }}
                        >
                          {CATEGORY_LABELS[log.category]}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {log.value} {log.unit} · {formatRelativeDate(log.logged_at)}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-sm font-bold text-foreground">{formatCO2(log.co2_kg)}</p>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(log.id)}
                        className="text-xs text-red-500 hover:text-red-700 opacity-0 group-hover:opacity-100 transition-opacity p-1 h-auto mt-0.5"
                        aria-label={`Delete ${log.activity} log`}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
