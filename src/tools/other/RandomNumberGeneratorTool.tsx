import { AlertCircle, Dices, Download } from 'lucide-react';
import { useState } from 'react';
import { CopyButton } from '../../components/common/CopyButton';
import { downloadTextFile } from '../../utils/fileHelpers';

function cryptoRandomInt(min: number, max: number): number {
  const range = max - min + 1;
  const maxValid = Math.floor(0xffffffff / range) * range;
  const buf = new Uint32Array(1);
  let val = 0;
  do {
    window.crypto.getRandomValues(buf);
    val = buf[0];
  } while (val >= maxValid);
  return min + (val % range);
}

export function RandomNumberGeneratorTool() {
  const [min, setMin] = useState(1);
  const [max, setMax] = useState(100);
  const [count, setCount] = useState(5);
  const [unique, setUnique] = useState(true);
  const [sortOrder, setSortOrder] = useState<'none' | 'asc' | 'desc'>('none');
  const [results, setResults] = useState<number[]>(() => [14, 42, 67, 81, 93]);
  const [error, setError] = useState('');

  const handleGenerate = () => {
    setError('');
    const lo = Math.trunc(min);
    const hi = Math.trunc(max);
    const qty = Math.trunc(count);

    if (lo > hi) {
      setError('Minimum value cannot be greater than maximum value.');
      return;
    }
    if (qty < 1 || qty > 1000) {
      setError('Quantity must be between 1 and 1,000.');
      return;
    }
    const span = hi - lo + 1;
    if (unique && qty > span) {
      setError(`Cannot generate ${qty} unique numbers from a range of ${span} integers.`);
      return;
    }

    let generated: number[] = [];
    if (unique) {
      const set = new Set<number>();
      while (set.size < qty) {
        set.add(cryptoRandomInt(lo, hi));
      }
      generated = Array.from(set);
    } else {
      for (let i = 0; i < qty; i++) {
        generated.push(cryptoRandomInt(lo, hi));
      }
    }

    if (sortOrder === 'asc') {
      generated.sort((a, b) => a - b);
    } else if (sortOrder === 'desc') {
      generated.sort((a, b) => b - a);
    }

    setResults(generated);
  };

  const resultsText = results.join(', ');

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-sky-50/40 p-5 sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-800 dark:bg-slate-900/50">
        <div>
          <label
            htmlFor="rng-min"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Minimum
          </label>
          <input
            id="rng-min"
            type="number"
            value={min}
            onChange={(e) => setMin(Number(e.target.value))}
            className="tabular-nums mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div>
          <label
            htmlFor="rng-max"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Maximum
          </label>
          <input
            id="rng-max"
            type="number"
            value={max}
            onChange={(e) => setMax(Number(e.target.value))}
            className="tabular-nums mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div>
          <label
            htmlFor="rng-count"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Quantity (1–1000)
          </label>
          <input
            id="rng-count"
            type="number"
            min={1}
            max={1000}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="tabular-nums mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div>
          <label
            htmlFor="rng-sort"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Sort Order
          </label>
          <select
            id="rng-sort"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as 'none' | 'asc' | 'desc')}
            className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          >
            <option value="none">Random Order</option>
            <option value="asc">Lowest to Highest</option>
            <option value="desc">Highest to Lowest</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 sm:col-span-2 lg:col-span-4">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={unique}
              onChange={(e) => setUnique(e.target.checked)}
              className="h-4 w-4 rounded text-purple-700"
            />
            <span>Unique numbers only (no duplicates)</span>
          </label>

          <button
            type="button"
            onClick={handleGenerate}
            className="inline-flex items-center gap-2 rounded-lg bg-purple-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-purple-800 dark:bg-purple-600"
          >
            <Dices className="h-4 w-4" aria-hidden="true" />
            <span>Generate Numbers</span>
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {results.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-semibold text-slate-900 dark:text-white">
              Generated Results (<span className="tabular-nums">{results.length}</span>)
            </span>
            <div className="flex items-center gap-2">
              <CopyButton text={resultsText} label="Copy List" />
              <button
                type="button"
                onClick={() => downloadTextFile(results.join('\n'), 'random-numbers.csv', 'text/csv')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-purple-400 dark:border-slate-700 dark:text-slate-300"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>CSV</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {results.map((num, idx) => (
              <span
                key={`${num}-${idx}`}
                className="tabular-nums rounded-lg border border-purple-200 bg-purple-50/70 px-3.5 py-2 font-mono text-base font-bold text-purple-800 dark:border-purple-900 dark:bg-purple-950/40 dark:text-purple-200"
              >
                {num}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
