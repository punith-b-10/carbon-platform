import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { emissionsService } from '../services/emissionsService';
import { useToast } from '../contexts/ToastContext';
import { Card, Button, Input, Select, LoadingSpinner } from '../components/ui/LoadingSpinner';
import {
  EMISSION_FACTORS,
  calculateCO2,
  formatCO2,
  CATEGORY_COLORS,
  CATEGORY_LABELS,
  CATEGORY_ICONS,
} from '../utils/carbonCalculator';

type Category = 'transportation' | 'energy' | 'food' | 'shopping';

const CATEGORIES: { value: Category; label: string; icon: string; description: string }[] = [
  { value: 'transportation', label: 'Transportation', icon: '🚗', description: 'How you get around' },
  { value: 'energy', label: 'Energy', icon: '⚡', description: 'Home energy use' },
  { value: 'food', label: 'Food', icon: '🥗', description: 'Dietary choices' },
  { value: 'shopping', label: 'Shopping', icon: '🛍️', description: 'Purchases & goods' },
];

const logSchema = z.object({
  value: z.number({ invalid_type_error: 'Value must be a number' }).positive('Must be greater than 0'),
  notes: z.string().max(500).optional(),
});

export default function CalculatorPage() {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [selectedCategory, setSelectedCategory] = useState<Category>('transportation');
  const [selectedActivity, setSelectedActivity] = useState('car');
  const [value, setValue] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const activities = useMemo(() => {
    const cat = EMISSION_FACTORS[selectedCategory];
    return Object.entries(cat).map(([key, info]) => ({
      value: key,
      label: `${info.icon} ${info.label}`,
      unit: info.unit,
      factor: info.factor,
    }));
  }, [selectedCategory]);

  const currentActivity = useMemo(
    () => activities.find(a => a.value === selectedActivity) ?? activities[0],
    [activities, selectedActivity]
  );

  const estimatedCO2 = useMemo(() => {
    const num = parseFloat(value);
    if (!num || num <= 0) return null;
    return calculateCO2(selectedCategory, selectedActivity, num);
  }, [selectedCategory, selectedActivity, value]);

  const handleCategoryChange = (cat: Category) => {
    setSelectedCategory(cat);
    const firstActivity = Object.keys(EMISSION_FACTORS[cat])[0];
    setSelectedActivity(firstActivity);
    setValue('');
    setErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = logSchema.safeParse({ value: parseFloat(value), notes: notes || undefined });
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach(i => {
        if (i.path[0]) fieldErrors[String(i.path[0])] = i.message;
      });
      setErrors(fieldErrors);
      return;
    }

    const co2 = calculateCO2(selectedCategory, selectedActivity, result.data.value);
    setSubmitting(true);
    try {
      await emissionsService.create({
        category: selectedCategory,
        activity: selectedActivity,
        value: result.data.value,
        unit: currentActivity?.unit ?? 'units',
        co2_kg: co2,
        notes: result.data.notes,
      });
      setSuccess(true);
      toast('success', 'Activity logged!', `${formatCO2(co2)} CO₂ recorded`);
      setTimeout(() => {
        setSuccess(false);
        setValue('');
        setNotes('');
      }, 2000);
    } catch (err) {
      toast('error', 'Failed to log activity', err instanceof Error ? err.message : undefined);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Carbon Calculator</h1>
        <p className="text-muted-foreground mt-1">Log activities to track your carbon footprint</p>
      </div>

      {/* Category selector */}
      <div>
        <p className="text-sm font-medium text-foreground mb-3">Select Category</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3" role="radiogroup" aria-label="Emission category">
          {CATEGORIES.map(cat => (
            <button
              key={cat.value}
              role="radio"
              aria-checked={selectedCategory === cat.value}
              onClick={() => handleCategoryChange(cat.value)}
              className={`
                p-3 rounded-xl border-2 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500
                ${selectedCategory === cat.value
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                  : 'border-border hover:border-muted-foreground/30 bg-white dark:bg-gray-900'}
              `}
            >
              <span className="text-2xl block mb-1.5" aria-hidden="true">{cat.icon}</span>
              <p className="text-xs font-semibold text-foreground">{cat.label}</p>
              <p className="text-xs text-muted-foreground mt-0.5 leading-tight">{cat.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Log form */}
      <Card className="p-6">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-xl mb-4"
          style={{ backgroundColor: `${CATEGORY_COLORS[selectedCategory]}20` }}
          aria-hidden="true"
        >
          {CATEGORY_ICONS[selectedCategory]}
        </div>
        <h2 className="text-lg font-semibold text-foreground mb-5">
          Log {CATEGORY_LABELS[selectedCategory]}
        </h2>

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {/* Activity select */}
          <Select
            label="Activity"
            value={selectedActivity}
            onChange={e => setSelectedActivity(e.target.value)}
            options={activities}
          />

          {/* Value input */}
          <div className="space-y-1.5">
            <label htmlFor="activity-value" className="block text-sm font-medium text-foreground">
              Amount <span className="text-muted-foreground font-normal">({currentActivity?.unit})</span>
            </label>
            <input
              id="activity-value"
              type="number"
              min="0.01"
              step="any"
              inputMode="decimal"
              value={value}
              onChange={e => setValue(e.target.value)}
              placeholder={`Enter ${currentActivity?.unit}`}
              aria-describedby={errors.value ? 'value-error' : undefined}
              aria-invalid={!!errors.value}
              className={`
                w-full px-3.5 py-2.5 rounded-xl border bg-background text-foreground text-sm
                placeholder:text-muted-foreground transition-colors
                focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent
                ${errors.value ? 'border-red-400' : 'border-border'}
              `}
            />
            {errors.value && (
              <p id="value-error" role="alert" className="text-xs text-red-500 font-medium">{errors.value}</p>
            )}
          </div>

          {/* CO2 preview */}
          {estimatedCO2 !== null && (
            <div
              className="flex items-center gap-3 p-4 rounded-xl"
              style={{ backgroundColor: `${CATEGORY_COLORS[selectedCategory]}10` }}
              aria-live="polite"
              aria-label={`Estimated CO2: ${formatCO2(estimatedCO2)}`}
            >
              <span className="text-2xl" aria-hidden="true">🌍</span>
              <div>
                <p className="text-sm text-muted-foreground">Estimated CO₂</p>
                <p className="text-2xl font-bold" style={{ color: CATEGORY_COLORS[selectedCategory] }}>
                  {formatCO2(estimatedCO2)}
                </p>
              </div>
              {estimatedCO2 === 0 && (
                <p className="text-xs text-green-600 font-medium ml-auto">Zero emission! 🎉</p>
              )}
            </div>
          )}

          {/* Notes */}
          <div className="space-y-1.5">
            <label htmlFor="log-notes" className="block text-sm font-medium text-foreground">
              Notes <span className="text-muted-foreground font-normal">(optional)</span>
            </label>
            <textarea
              id="log-notes"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              maxLength={500}
              rows={2}
              placeholder="Any additional context..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <Button
              type="submit"
              isLoading={submitting}
              className="flex-1"
            >
              {success ? '✓ Logged!' : 'Log Activity'}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => navigate('/dashboard')}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Card>

      {/* Emission factor reference */}
      <Card className="p-5">
        <h2 className="text-sm font-semibold text-foreground mb-3">
          📋 Emission Factors Reference
        </h2>
        <div className="space-y-1.5">
          {activities.map(act => (
            <div key={act.value} className="flex justify-between items-center text-xs py-1 border-b border-border last:border-0">
              <span className="text-foreground">{act.label}</span>
              <span className="text-muted-foreground font-mono">
                {act.factor === 0 ? '0 kg CO₂' : `${act.factor} kg CO₂/${act.unit}`}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
