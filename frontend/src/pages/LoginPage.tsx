import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { Button, Input } from '../components/ui/LoadingSpinner';
import { ApiError } from '../services/api';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    navigate('/dashboard', { replace: true });
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = schema.safeParse({ email, password });
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach(i => { if (i.path[0]) fieldErrors[String(i.path[0])] = i.message; });
      setErrors(fieldErrors);
      return;
    }

    setSubmitting(true);
    try {
      await login(result.data.email, result.data.password);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.statusCode === 401) {
        setErrors({ password: 'Invalid email or password' });
      } else {
        toast('error', 'Login failed', err instanceof Error ? err.message : undefined);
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
          <h2 className="text-xl font-bold text-foreground">Welcome back</h2>
          <p className="text-sm text-muted-foreground mt-1">Sign in to your account</p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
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
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            error={errors.password}
            autoComplete="current-password"
            placeholder="Your password"
            aria-required="true"
          />

          <Button type="submit" isLoading={submitting} className="w-full mt-2" size="lg">
            Sign In
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground mt-6">
          Don't have an account?{' '}
          <Link to="/register" className="text-primary-600 hover:text-primary-700 font-semibold transition-colors">
            Sign up free
          </Link>
        </p>
      </div>

      <p className="mt-6 text-xs text-muted-foreground text-center max-w-xs">
        By signing in, you agree to track and improve your carbon footprint 🌍
      </p>
    </div>
  );
}
