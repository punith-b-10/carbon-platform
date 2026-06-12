import { useAsync } from '../hooks';
import { badgesService } from '../services/index';
import { Card, LoadingSpinner, EmptyState } from '../components/ui/LoadingSpinner';
import { useAuth } from '../contexts/AuthContext';
import { formatDate } from '../utils';

export default function BadgesPage() {
  const { user } = useAuth();
  const { data: badges, loading, error } = useAsync(() => badgesService.getMine(), []);

  const earned = badges?.filter(b => b.earned) ?? [];
  const unearned = badges?.filter(b => !b.earned) ?? [];

  if (loading) {
    return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>;
  }

  if (error) {
    return <EmptyState icon="⚠️" title="Failed to load badges" description={error} />;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Badges & Achievements</h1>
        <p className="text-muted-foreground mt-1">Earn badges by building sustainable habits</p>
      </div>

      {/* Stats banner */}
      <Card className="p-5 eco-gradient text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white/80 text-sm">Total Points</p>
            <p className="text-3xl font-bold">{user?.points ?? 0}</p>
          </div>
          <div className="text-center">
            <p className="text-white/80 text-sm">Badges Earned</p>
            <p className="text-3xl font-bold">{earned.length}/{badges?.length ?? 0}</p>
          </div>
          <div className="text-right">
            <p className="text-white/80 text-sm">Streak</p>
            <p className="text-3xl font-bold">🔥 {user?.streak_days ?? 0}</p>
          </div>
        </div>
      </Card>

      {/* Earned badges */}
      {earned.length > 0 && (
        <section aria-label="Earned badges">
          <h2 className="text-lg font-semibold text-foreground mb-3">
            Earned ({earned.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {earned.map(badge => (
              <BadgeCard key={badge.id} badge={badge} earned />
            ))}
          </div>
        </section>
      )}

      {/* Locked badges */}
      {unearned.length > 0 && (
        <section aria-label="Locked badges">
          <h2 className="text-lg font-semibold text-foreground mb-3">
            Locked ({unearned.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {unearned.map(badge => (
              <BadgeCard key={badge.id} badge={badge} earned={false} />
            ))}
          </div>
        </section>
      )}

      {(!badges || badges.length === 0) && (
        <EmptyState icon="🏆" title="No badges yet" description="Start logging activities to earn your first badge!" />
      )}
    </div>
  );
}

interface BadgeCardProps {
  badge: {
    id: string;
    name: string;
    description: string;
    icon: string;
    color: string;
    condition_type: string;
    condition_value: number;
    earned: boolean;
    earned_at: string | null;
  };
  earned: boolean;
}

function BadgeCard({ badge, earned }: BadgeCardProps) {
  const conditionText = () => {
    switch (badge.condition_type) {
      case 'first_log': return 'Log your first activity';
      case 'streak_days': return `Maintain a ${badge.condition_value}-day streak`;
      case 'reduction_percent': return `Reduce emissions by ${badge.condition_value}%`;
      default: return badge.description;
    }
  };

  return (
    <Card className={`p-5 text-center transition-all ${earned ? 'border-2' : 'opacity-60 grayscale'}`}
      style={earned ? { borderColor: `${badge.color}40` } : undefined}
    >
      <div
        className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-3 shadow-inner"
        style={{ backgroundColor: earned ? `${badge.color}20` : '#f3f4f6' }}
        aria-hidden="true"
      >
        {earned ? badge.icon : '🔒'}
      </div>

      <h3 className="font-bold text-foreground">{badge.name}</h3>
      <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{badge.description}</p>

      {!earned && (
        <p className="text-xs text-muted-foreground mt-2 italic">{conditionText()}</p>
      )}

      {earned && badge.earned_at && (
        <p className="text-xs text-muted-foreground mt-2">
          Earned {formatDate(badge.earned_at)}
        </p>
      )}

      {earned && (
        <div
          className="mt-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold"
          style={{ backgroundColor: `${badge.color}20`, color: badge.color }}
        >
          ✓ Earned
        </div>
      )}
    </Card>
  );
}
