import { useMemo, useState } from 'react';
import { CopyButton } from '../../components/common/CopyButton';

type CalcMode = 'percentOf' | 'whatPercent' | 'percentChange' | 'addSubtract';

const MODES: { id: CalcMode; label: string }[] = [
  { id: 'percentOf', label: 'X% of Y' },
  { id: 'whatPercent', label: 'X is what % of Y' },
  { id: 'percentChange', label: '% Change (X to Y)' },
  { id: 'addSubtract', label: 'Increase / Decrease' },
];

function formatNum(val: number): string {
  if (!Number.isFinite(val)) return '—';
  return Number(val.toFixed(6)).toString();
}

export function PercentageCalculatorTool() {
  const [mode, setMode] = useState<CalcMode>('percentOf');
  const [valA, setValA] = useState('25');
  const [valB, setValB] = useState('400');
  const [direction, setDirection] = useState<'increase' | 'decrease'>('increase');

  const computed = useMemo(() => {
    const a = Number(valA);
    const b = Number(valB);
    if (!valA.trim() || !valB.trim() || Number.isNaN(a) || Number.isNaN(b)) {
      return { valid: false, answer: '—', formula: 'Enter valid numbers to calculate.' };
    }

    switch (mode) {
      case 'percentOf': {
        const res = (a / 100) * b;
        return {
          valid: true,
          answer: formatNum(res),
          formula: `(${a} ÷ 100) × ${b} = ${formatNum(res)}`,
        };
      }
      case 'whatPercent': {
        if (b === 0) {
          return { valid: false, answer: 'Undefined', formula: 'Cannot divide by zero.' };
        }
        const res = (a / b) * 100;
        return {
          valid: true,
          answer: `${formatNum(res)}%`,
          formula: `(${a} ÷ ${b}) × 100 = ${formatNum(res)}%`,
        };
      }
      case 'percentChange': {
        if (a === 0) {
          return {
            valid: false,
            answer: 'Undefined',
            formula: 'Starting value cannot be zero for % change.',
          };
        }
        const res = ((b - a) / Math.abs(a)) * 100;
        const sign = res > 0 ? '+' : '';
        return {
          valid: true,
          answer: `${sign}${formatNum(res)}%`,
          formula: `((${b} − ${a}) ÷ |${a}|) × 100 = ${sign}${formatNum(res)}%`,
        };
      }
      case 'addSubtract': {
        const factor = direction === 'increase' ? 1 + b / 100 : 1 - b / 100;
        const res = a * factor;
        return {
          valid: true,
          answer: formatNum(res),
          formula: `${a} ${direction === 'increase' ? '+' : '−'} ${b}% = ${formatNum(res)}`,
        };
      }
    }
  }, [mode, valA, valB, direction]);

  const labels = {
    percentOf: ['Percentage (%)', 'Of Number'],
    whatPercent: ['Part Value (X)', 'Total Value (Y)'],
    percentChange: ['Initial Value (From)', 'Final Value (To)'],
    addSubtract: ['Base Value', 'Percentage (%)'],
  }[mode];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-sky-50/40 p-2 dark:border-slate-800 dark:bg-slate-900/50">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors sm:text-sm ${
              mode === m.id
                ? 'bg-purple-700 text-white dark:bg-purple-600'
                : 'text-slate-700 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="pct-a"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            {labels[0]}
          </label>
          <input
            id="pct-a"
            type="number"
            step="any"
            value={valA}
            onChange={(e) => setValA(e.target.value)}
            className="tabular-nums mt-1.5 h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-base text-slate-900 focus:border-purple-600 focus:ring-2 focus:ring-purple-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div>
          <label
            htmlFor="pct-b"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            {labels[1]}
          </label>
          <input
            id="pct-b"
            type="number"
            step="any"
            value={valB}
            onChange={(e) => setValB(e.target.value)}
            className="tabular-nums mt-1.5 h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-base text-slate-900 focus:border-purple-600 focus:ring-2 focus:ring-purple-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>
      </div>

      {mode === 'addSubtract' && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDirection('increase')}
            className={`rounded-lg border px-4 py-2 text-sm font-semibold ${
              direction === 'increase'
                ? 'border-purple-600 bg-purple-700 text-white'
                : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            + Increase
          </button>
          <button
            type="button"
            onClick={() => setDirection('decrease')}
            className={`rounded-lg border px-4 py-2 text-sm font-semibold ${
              direction === 'decrease'
                ? 'border-purple-600 bg-purple-700 text-white'
                : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            − Decrease
          </button>
        </div>
      )}

      <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-purple-200 bg-purple-50/60 p-6 sm:flex-row sm:items-center dark:border-purple-900 dark:bg-purple-950/30">
        <div>
          <p className="text-xs font-semibold tracking-wide text-purple-700 uppercase dark:text-purple-300">
            Result
          </p>
          <p className="font-display tabular-nums mt-1 text-3xl font-extrabold text-slate-900 dark:text-white">
            {computed.answer}
          </p>
          <p className="mt-1 font-mono text-xs text-slate-600 dark:text-slate-400">
            {computed.formula}
          </p>
        </div>
        <CopyButton text={computed.valid ? computed.answer : ''} label="Copy Result" />
      </div>
    </div>
  );
}
