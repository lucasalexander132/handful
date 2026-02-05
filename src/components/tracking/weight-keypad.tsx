import { useState, useCallback } from 'react';
import { Delete } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { WeightUnit } from '@/hooks/useWeightUnit';

interface WeightKeypadProps {
  initialWeight?: number;
  unit: WeightUnit;
  onLog: (weight: number) => void;
  onBack: () => void;
}

const RANGE: Record<WeightUnit, { min: number; max: number }> = {
  lbs: { min: 50, max: 700 },
  kg: { min: 20, max: 320 },
};

export function WeightKeypad({ initialWeight, unit, onLog, onBack }: WeightKeypadProps) {
  const [value, setValue] = useState<string>(
    initialWeight != null ? initialWeight.toFixed(1) : ''
  );
  const [hasEdited, setHasEdited] = useState(false);
  const [showError, setShowError] = useState(false);

  const range = RANGE[unit];

  const isValidForLog = useCallback(() => {
    if (value === '' || value === '.') return false;
    const num = parseFloat(value);
    return !isNaN(num) && num >= range.min && num <= range.max;
  }, [value, range]);

  const handleDigit = useCallback((digit: string) => {
    setValue(prev => {
      // First digit press replaces the pre-filled value
      if (!hasEdited) {
        setHasEdited(true);
        if (digit === '.') return '0.';
        return digit;
      }

      // Only one decimal point allowed
      if (digit === '.' && prev.includes('.')) return prev;

      // At most one digit after decimal
      if (/\.\d$/.test(prev) && digit !== '.') return prev;

      // No leading zeros except "0."
      if (prev === '0' && digit !== '.') return prev;

      // Maximum 5 characters
      if (prev.length >= 5) return prev;

      return prev + digit;
    });
  }, [hasEdited]);

  const handleBackspace = useCallback(() => {
    setHasEdited(true);
    setValue(prev => prev.slice(0, -1));
  }, []);

  const handleIncrement = useCallback((delta: number) => {
    setHasEdited(true);
    setValue(prev => {
      const base = prev !== '' && !isNaN(parseFloat(prev))
        ? parseFloat(prev)
        : (initialWeight ?? 150);
      const next = Math.round((base + delta) * 10) / 10;
      const clamped = Math.min(Math.max(next, range.min), range.max);
      return clamped.toFixed(1);
    });
  }, [initialWeight, range]);

  const handleLog = useCallback(() => {
    if (!isValidForLog()) {
      setShowError(true);
      setTimeout(() => setShowError(false), 600);
      return;
    }
    onLog(parseFloat(value));
  }, [value, isValidForLog, onLog]);

  const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0'];

  return (
    <div className="flex flex-col gap-3 px-2">
      {/* Display row with increment/decrement */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => handleIncrement(-0.1)}
          className="h-12 w-14 rounded-lg bg-muted text-foreground text-lg font-semibold
                     active:scale-95 transition-transform flex items-center justify-center"
        >
          -0.1
        </button>

        <div
          className={cn(
            'flex-1 h-16 rounded-xl border-2 flex items-center justify-center gap-2 transition-colors',
            showError ? 'border-destructive' : 'border-border'
          )}
        >
          <span className="text-4xl font-bold text-foreground">
            {value || '—'}
          </span>
          <span className="text-lg text-muted-foreground">{unit}</span>
        </div>

        <button
          type="button"
          onClick={() => handleIncrement(0.1)}
          className="h-12 w-14 rounded-lg bg-muted text-foreground text-lg font-semibold
                     active:scale-95 transition-transform flex items-center justify-center"
        >
          +0.1
        </button>
      </div>

      {/* Numeric keypad grid */}
      <div className="grid grid-cols-3 gap-2">
        {digits.map(d => (
          <button
            key={d}
            type="button"
            onClick={() => handleDigit(d)}
            className="h-12 rounded-lg bg-muted text-foreground text-xl font-semibold
                       active:scale-95 transition-transform flex items-center justify-center"
          >
            {d}
          </button>
        ))}

        {/* Backspace */}
        <button
          type="button"
          onClick={handleBackspace}
          className="h-12 rounded-lg bg-muted text-foreground text-xl font-semibold
                     active:scale-95 transition-transform flex items-center justify-center"
        >
          <Delete className="h-5 w-5" />
        </button>
      </div>

      {/* Action row */}
      <button
        type="button"
        onClick={handleLog}
        disabled={!isValidForLog()}
        className="h-12 rounded-xl bg-primary text-primary-foreground text-lg font-semibold
                   disabled:opacity-40 active:scale-[0.98] transition-transform"
      >
        Log Weight
      </button>

      <button
        type="button"
        onClick={onBack}
        className="py-2 text-sm text-muted-foreground"
      >
        Back
      </button>
    </div>
  );
}
