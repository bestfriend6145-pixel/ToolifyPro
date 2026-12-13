import { RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CopyButton } from '../../components/common/CopyButton';

const LIMITS = [
  { name: 'SEO Meta Title', limit: 60 },
  { name: 'SMS Message', limit: 160 },
  { name: 'SEO Meta Description', limit: 160 },
  { name: 'X / Twitter Post', limit: 280 },
  { name: 'Instagram Caption', limit: 2200 },
  { name: 'LinkedIn Post', limit: 3000 },
];

export function CharacterCounterTool() {
  const [text, setText] = useState('');

  const metrics = useMemo(() => {
    const total = text.length;
    const withoutSpaces = text.replace(/\s/g, '').length;
    const spacesOnly = total - withoutSpaces;
    const lines = text ? text.split(/\r\n|\r|\n/).length : 0;
    const bytes = new TextEncoder().encode(text).length;
    return { total, withoutSpaces, spacesOnly, lines, bytes };
  }, [text]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <MetricCard label="Total Characters" value={metrics.total} primary />
        <MetricCard label="Without Spaces" value={metrics.withoutSpaces} />
        <MetricCard label="Whitespace" value={metrics.spacesOnly} />
        <MetricCard label="Lines" value={metrics.lines} />
        <MetricCard label="UTF-8 Bytes" value={metrics.bytes} />
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <label
            htmlFor="char-counter-input"
            className="text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Your text
          </label>
          <div className="flex items-center gap-2">
            <CopyButton text={text} label="Copy" />
            <button
              type="button"
              disabled={!text}
              onClick={() => setText('')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-red-300 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-300"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>
        </div>

        <textarea
          id="char-counter-input"
          rows={8}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste a headline, meta description, or social caption to check exact character limits..."
          className="w-full rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-900 focus:border-purple-600 focus:ring-2 focus:ring-purple-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
      </div>

      {/* Platform & SEO Limits */}
      <div className="rounded-xl border border-slate-200 bg-sky-50/40 p-5 dark:border-slate-800 dark:bg-slate-900/50">
        <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
          Platform &amp; SEO Length Limits
        </h3>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {LIMITS.map((item) => {
            const pct = Math.min(100, Math.round((metrics.total / item.limit) * 100));
            const over = metrics.total > item.limit;
            return (
              <div key={item.name}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {item.name}
                  </span>
                  <span
                    className={`tabular-nums font-semibold ${
                      over
                        ? 'text-red-600 dark:text-red-400'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {metrics.total} / {item.limit} {over ? '(Over limit)' : ''}
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className={`h-full transition-all duration-150 ${
                      over ? 'bg-red-500' : 'bg-purple-600 dark:bg-purple-500'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function MetricCard({
  label,
  value,
  primary = false,
}: {
  label: string;
  value: number;
  primary?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border p-3.5 ${
        primary
          ? 'border-purple-200 bg-purple-50/60 dark:border-purple-900 dark:bg-purple-950/40'
          : 'border-slate-200 bg-sky-50/40 dark:border-slate-800 dark:bg-slate-900'
      }`}
    >
      <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</div>
      <div
        className={`font-display tabular-nums mt-1 text-xl font-bold ${
          primary ? 'text-purple-700 dark:text-purple-300' : 'text-slate-900 dark:text-white'
        }`}
      >
        {value}
      </div>
    </div>
  );
}
