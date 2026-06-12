import { useState, useMemo } from 'react';
import { useAsync } from '../hooks';
import { recommendationsService } from '../services/index';
import { Card, Button, EmptyState, BadgePill, LoadingSpinner } from '../components/ui/LoadingSpinner';
import { useToast } from '../contexts/ToastContext';
import { getDifficultyColor, getCostImpactColor } from '../utils';
import { formatCO2 } from '../utils/carbonCalculator';
import type { Recommendation } from '../types';

type Filter = 'all' | 'pending' | 'accepted' | 'completed';

export default function RecommendationsPage() {
  const { toast } = useToast();
  const [filter, setFilter] = useState<Filter>('all');
  const [updating, setUpdating] = useState<string | null>(null);

  const { data: recs, loading, error, refetch } = useAsync(
    () => recommendationsService.getAll(),
    []
  );

  const filtered = useMemo(() => {
    if (!recs) return [];
    if (filter === 'all') return recs.filter(r => r.user_status !== 'dismissed');
    return recs.filter(r => r.user_status === filter);
  }, [recs, filter]);

  const handleAction = async (rec: Recommendation, status: 'accepted' | 'completed' | 'dismissed') => {
    setUpdating(rec.id);
    try {
      await recommendationsService.updateStatus(rec.id, status);
      toast('success', status === 'completed' ? '🎉 Recommendation completed! +50 pts' : `Marked as ${status}`);
      refetch();
    } catch {
      toast('error', 'Failed to update');
    } finally {
      setUpdating(null);
    }
  };

  const filters: { value: Filter; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'pending', label: 'Pending' },
    { value: 'accepted', label: 'In Progress' },
    { value: 'completed', label: 'Completed' },
  ];

  if (loading) {
    return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>;
  }

  if (error) {
    return <EmptyState icon="⚠️" title="Failed to load" description={error} />;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Recommendations</h1>
        <p className="text-muted-foreground mt-1">
          Personalised tips to reduce your carbon footprint
        </p>
      </div>

      {/* Filter bar */}
      <div className="flex gap-1 p-1 bg-muted rounded-xl w-fit flex-wrap" role="tablist" aria-label="Filter recommendations">
        {filters.map(f => (
          <button
            key={f.value}
            role="tab"
            aria-selected={filter === f.value}
            onClick={() => setFilter(f.value)}
            className={`
              px-4 py-2 rounded-lg text-sm font-medium transition-all
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500
              ${filter === f.value
                ? 'bg-white dark:bg-gray-800 text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'}
            `}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon="💡"
          title="No recommendations here"
          description={filter === 'completed' ? "Complete some recommendations to see them here." : "Great work — you've addressed all current tips!"}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map(rec => (
            <RecommendationCard
              key={rec.id}
              rec={rec}
              updating={updating === rec.id}
              onAccept={() => handleAction(rec, 'accepted')}
              onComplete={() => handleAction(rec, 'completed')}
              onDismiss={() => handleAction(rec, 'dismissed')}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface RecCardProps {
  rec: Recommendation;
  updating: boolean;
  onAccept: () => void;
  onComplete: () => void;
  onDismiss: () => void;
}

function RecommendationCard({ rec, updating, onAccept, onComplete, onDismiss }: RecCardProps) {
  const isCompleted = rec.user_status === 'completed';
  const isAccepted = rec.user_status === 'accepted';

  return (
    <Card className={`p-5 flex flex-col gap-4 ${isCompleted ? 'opacity-75' : ''}`}>
      {/* Header */}
      <div className="flex items-start gap-3">
        <div className="text-3xl flex-shrink-0" aria-hidden="true">{rec.icon}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-foreground leading-snug">{rec.title}</h3>
            {isCompleted && (
              <span className="text-green-600 text-lg flex-shrink-0" aria-label="Completed">✓</span>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{rec.description}</p>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-3 gap-3">
        <div className="text-center p-2.5 rounded-xl bg-muted/50">
          <p className="text-xs text-muted-foreground mb-0.5">CO₂ Saved</p>
          <p className="text-sm font-bold text-green-600">-{formatCO2(rec.potential_co2_savings_kg)}</p>
        </div>
        <div className="text-center p-2.5 rounded-xl bg-muted/50">
          <p className="text-xs text-muted-foreground mb-0.5">Difficulty</p>
          <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-md ${getDifficultyColor(rec.difficulty)}`}>
            {rec.difficulty.charAt(0).toUpperCase() + rec.difficulty.slice(1)}
          </span>
        </div>
        <div className="text-center p-2.5 rounded-xl bg-muted/50">
          <p className="text-xs text-muted-foreground mb-0.5">Eco Score</p>
          <p className="text-sm font-bold text-primary-600">{rec.environmental_score}/10</p>
        </div>
      </div>

      {/* Cost impact */}
      {rec.cost_amount !== null && (
        <p className={`text-xs font-medium ${getCostImpactColor(rec.cost_impact)}`}>
          {rec.cost_impact === 'saves' && `💰 Saves ~£${rec.cost_amount}/year`}
          {rec.cost_impact === 'costs' && `💸 Costs ~£${rec.cost_amount} upfront`}
          {rec.cost_impact === 'neutral' && '⚖️ Cost neutral'}
        </p>
      )}

      {/* Tags */}
      {rec.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {rec.tags.map(tag => (
            <BadgePill key={tag} label={tag} />
          ))}
        </div>
      )}

      {/* Actions */}
      {!isCompleted && (
        <div className="flex gap-2 pt-1">
          {isAccepted ? (
            <Button
              size="sm"
              onClick={onComplete}
              isLoading={updating}
              className="flex-1 bg-green-600 hover:bg-green-700"
            >
              ✓ Mark Complete
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={onAccept}
              isLoading={updating}
              className="flex-1"
            >
              Start This
            </Button>
          )}
          <Button
            size="sm"
            variant="ghost"
            onClick={onDismiss}
            disabled={updating}
            aria-label="Dismiss recommendation"
          >
            ✕
          </Button>
        </div>
      )}
    </Card>
  );
}
