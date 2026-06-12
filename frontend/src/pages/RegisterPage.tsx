import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { Button, Input } from '../components/ui/LoadingSpinner';
import { ApiError } from '../services/api';

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(50)
    .regex(/^[a-zA-Z\s'-]+$/, 'Name contains invalid characters'),
  email: z.string().email('Enter a valid email address'),
  password: z
    .string()
    .min(8, 'At least 8 characters')
    .regex(/[A-Z]/, 'Must contain an uppercase letter')
    .regex(/[a-z]/, 'Must contain a lowercase letter')
    .regex(/[0-9]/, 'Must contain a number'),
  confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

function PasswordStrength({ password }: { password: string }) {
  const checks = [
    { label: '8+ characters', ok: password.length >= 8 },
    { label: 'Uppercase', ok: /[A-Z]/.test(password) },
    { label: 'Lowercase', ok: /[a-z]/.test(password) },
    { label: 'Number', ok: /[0-9]/.test(password) },
  ];
  const score = checks.filter(c => c.ok).length;
  const colors = ['bg-red-400', 'bg-orange-400', 'bg-yellow-400', 'bg-green-400', 'bg-green-500'];

  if (!password) return null;

  return (
    <div className="mt-2 space-y-1.5" aria-live="polite" aria-label="Password strength">
      <div className="flex gap-1">
        {[0, 1, 2, 3].map(i => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${i < score ? colors[score] : 'bg-muted'}`} />
        ))}
      </div>
      <div className="flex gap-2 flex-wrap">
        {checks.map(c => (
          <span key={c.label} className={`text-xs ${c.ok ? 'text-green-600' : 'text-muted-foreground'}`}>
            {c.ok ? '✓' : '○'} {c.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function RegisterPage() {
  const { register, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    navigate('/dashboard', { replace: true });
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = schema.safeParse({ name, email, password, confirmPassword });
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach(i => { if (i.path[0]) fieldErrors[String(i.path[0])] = i.message; });
      setErrors(fieldErrors);
      return;
    }

    setSubmitting(true);
    try {
      await register(result.data.email, result.data.password, result.data.name);
      toast('success', 'Welcome to EcoTrack! 🌿', 'Your account has been created');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.statusCode === 409) {
        setErrors({ email: 'This email is already registered' });
      } else {
        toast('error', 'Registration failed', err instanceof Error ? err.message : undefined);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-br from-primary-50 via-background to-secondary-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      {/* Logo */}
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 rounded-2xl eco-gradient flex items-center justify-center text-2xl shadow-lg">
          🌿
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">EcoTrack</h1>
          <p className="text-xs text-muted-foreground">Carbon Footprint Tracker</p>
        </div>
      </div>

      {/* Form card */}
      <div className="w-full max-w-sm glass-card p-8">
        <div className="mb-6 text-center">
          <h2 className="text-xl font-bold text-foreground">Create your account</h2>
          <p className="text-sm text-muted-foreground mt-1">Start tracking your carbon footprint today</p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <Input
            label="Full Name"
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            error={errors.name}
            autoComplete="name"
            placeholder="Jane Smith"
            aria-required="true"
          />
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            error={errors.email}
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            aria-required="true"
          />
          <div>
            <Input
              label="Password"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              error={errors.password}
              autoComplete="new-password"
              placeholder="Create a strong password"
              aria-required="true"
            />
            <PasswordStrength password={password} />
          </div>
          <Input
            label="Confirm Password"
            type="password"
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
            error={errors.confirmPassword}
            autoComplete="new-password"
            placeholder="Repeat your password"
            aria-required="true"
          />

          <Button type="submit" isLoading={submitting} className="w-full mt-2" size="lg">
            Create Account
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-primary-600 hover:text-primary-700 font-semibold transition-colors">
            Sign in
          </Link>
        </p>
      </div>

      {/* Benefits */}
      <div className="mt-8 grid grid-cols-3 gap-4 max-w-sm w-full text-center">
        {[
          { icon: '📊', text: 'Track emissions' },
          { icon: '💡', text: 'Get tips' },
          { icon: '🏆', text: 'Earn badges' },
        ].map(item => (
          <div key={item.text} className="p-3 glass-card rounded-xl">
            <p className="text-xl mb-1" aria-hidden="true">{item.icon}</p>
            <p className="text-xs text-muted-foreground font-medium">{item.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
