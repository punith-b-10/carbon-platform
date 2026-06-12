import { useState } from 'react';
import { z } from 'zod';
import { useAuth } from '../contexts/AuthContext';
import { usersService } from '../services/index';
import { useToast } from '../contexts/ToastContext';
import { Card, Button, Input, LoadingSpinner } from '../components/ui/LoadingSpinner';
import { getInitials } from '../utils';

const AVATAR_COLORS = [
  '#16A34A', '#0EA5E9', '#F59E0B', '#8B5CF6',
  '#EC4899', '#EF4444', '#06B6D4', '#84CC16',
];

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(50).trim()
    .regex(/^[a-zA-Z\s'-]+$/, 'Name contains invalid characters'),
  goal_monthly_kg: z.coerce.number().min(10, 'Goal must be at least 10kg').max(10000),
});

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const { toast } = useToast();

  const [name, setName] = useState(user?.name ?? '');
  const [goal, setGoal] = useState(String(user?.goal_monthly_kg ?? 200));
  const [avatarColor, setAvatarColor] = useState(user?.avatar_color ?? '#16A34A');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = profileSchema.safeParse({ name, goal_monthly_kg: goal });
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach(i => {
        if (i.path[0]) fieldErrors[String(i.path[0])] = i.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setSaving(true);
    try {
      const updated = await usersService.updateProfile({
        name: result.data.name,
        goal_monthly_kg: result.data.goal_monthly_kg,
        avatar_color: avatarColor,
      });
      updateUser(updated);
      toast('success', 'Profile updated!');
    } catch (err) {
      toast('error', 'Failed to update profile', err instanceof Error ? err.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>;
  }

  return (
    <div className="max-w-xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Profile</h1>
        <p className="text-muted-foreground mt-1">Manage your account settings and preferences</p>
      </div>

      {/* Avatar section */}
      <Card className="p-6">
        <div className="flex items-center gap-4 mb-6">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold text-white shadow-lg"
            style={{ backgroundColor: avatarColor }}
            aria-label={`Avatar for ${user.name}`}
          >
            {getInitials(user.name)}
          </div>
          <div>
            <p className="font-semibold text-foreground text-lg">{user.name}</p>
            <p className="text-sm text-muted-foreground">{user.email}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Member since {new Date(user.created_at).getFullYear()}</p>
          </div>
        </div>

        {/* Color picker */}
        <div className="mb-6">
          <p className="text-sm font-medium text-foreground mb-2">Avatar Color</p>
          <div className="flex gap-2 flex-wrap" role="radiogroup" aria-label="Choose avatar color">
            {AVATAR_COLORS.map(color => (
              <button
                key={color}
                role="radio"
                aria-checked={avatarColor === color}
                aria-label={`Color ${color}`}
                onClick={() => setAvatarColor(color)}
                className={`w-8 h-8 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary-500 ${
                  avatarColor === color ? 'ring-2 ring-offset-2 ring-foreground scale-110' : 'hover:scale-105'
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>

        <form onSubmit={handleSave} noValidate className="space-y-4">
          <Input
            label="Display Name"
            value={name}
            onChange={e => setName(e.target.value)}
            error={errors.name}
            autoComplete="name"
            aria-required="true"
          />

          <div className="space-y-1.5">
            <label htmlFor="goal-input" className="block text-sm font-medium text-foreground">
              Monthly CO₂ Goal <span className="text-muted-foreground font-normal">(kg)</span>
            </label>
            <input
              id="goal-input"
              type="number"
              min="10"
              max="10000"
              step="10"
              value={goal}
              onChange={e => setGoal(e.target.value)}
              aria-describedby={errors.goal_monthly_kg ? 'goal-error' : 'goal-hint'}
              aria-invalid={!!errors.goal_monthly_kg}
              className={`
                w-full px-3.5 py-2.5 rounded-xl border bg-background text-foreground text-sm
                placeholder:text-muted-foreground transition-colors
                focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent
                ${errors.goal_monthly_kg ? 'border-red-400' : 'border-border'}
              `}
            />
            {errors.goal_monthly_kg ? (
              <p id="goal-error" role="alert" className="text-xs text-red-500 font-medium">{errors.goal_monthly_kg}</p>
            ) : (
              <p id="goal-hint" className="text-xs text-muted-foreground">
                Global target: 167kg/month (2t/year). Current average: ~400kg/month.
              </p>
            )}
          </div>

          <Button type="submit" isLoading={saving} className="w-full">
            Save Changes
          </Button>
        </form>
      </Card>

      {/* Stats card */}
      <Card className="p-5">
        <h2 className="font-semibold text-foreground mb-4">Your Stats</h2>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 rounded-xl bg-muted/50">
            <p className="text-2xl font-bold text-foreground">{user.points}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Points</p>
          </div>
          <div className="text-center p-3 rounded-xl bg-muted/50">
            <p className="text-2xl font-bold text-foreground">🔥 {user.streak_days}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Day Streak</p>
          </div>
          <div className="text-center p-3 rounded-xl bg-muted/50">
            <p className="text-2xl font-bold text-foreground">{user.sustainability_score}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Eco Score</p>
          </div>
        </div>
      </Card>

      {/* Account info */}
      <Card className="p-5">
        <h2 className="font-semibold text-foreground mb-3">Account Info</h2>
        <dl className="space-y-2">
          <div className="flex justify-between text-sm">
            <dt className="text-muted-foreground">Email</dt>
            <dd className="text-foreground font-medium">{user.email}</dd>
          </div>
          <div className="flex justify-between text-sm">
            <dt className="text-muted-foreground">User ID</dt>
            <dd className="text-muted-foreground font-mono text-xs">{user.id.slice(0, 8)}...</dd>
          </div>
          <div className="flex justify-between text-sm">
            <dt className="text-muted-foreground">Joined</dt>
            <dd className="text-foreground">
              {new Date(user.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
            </dd>
          </div>
        </dl>
      </Card>
    </div>
  );
}
