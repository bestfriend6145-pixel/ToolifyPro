import { RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { CopyButton } from '../../components/common/CopyButton';

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const NUMBERS = '0123456789';
const SYMBOLS = '!@#$%^&*()-_=+[]{}|;:,.<>?';
const AMBIGUOUS = /[0O1lI]/g;

function getRandomInt(max: number): number {
  const array = new Uint32Array(1);
  const limit = Math.floor(0xffffffff / max) * max;
  let val = 0;
  do {
    window.crypto.getRandomValues(array);
    val = array[0];
  } while (val >= limit);
  return val % max;
}

export function PasswordGeneratorTool() {
  const [length, setLength] = useState(16);
  const [useUpper, setUseUpper] = useState(true);
  const [useLower, setUseLower] = useState(true);
  const [useNumbers, setUseNumbers] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(false);
  const [password, setPassword] = useState('');
  const [bulkList, setBulkList] = useState<string[]>([]);

  const buildCharset = useCallback(() => {
    let chars = '';
    if (useUpper) chars += UPPER;
    if (useLower) chars += LOWER;
    if (useNumbers) chars += NUMBERS;
    if (useSymbols) chars += SYMBOLS;
    if (excludeAmbiguous) chars = chars.replace(AMBIGUOUS, '');
    return chars;
  }, [useUpper, useLower, useNumbers, useSymbols, excludeAmbiguous]);

  const generateOne = useCallback(
    (charset: string): string => {
      if (!charset) return '';
      let out = '';
      for (let i = 0; i < length; i++) {
        out += charset[getRandomInt(charset.length)];
      }
      return out;
    },
    [length]
  );

  const handleGenerate = useCallback(() => {
    const charset = buildCharset();
    if (!charset) {
      setPassword('');
      setBulkList([]);
      return;
    }
    setPassword(generateOne(charset));
    setBulkList([]);
  }, [buildCharset, generateOne]);

  useEffect(() => {
    handleGenerate();
  }, [handleGenerate]);

  const charsetSize = buildCharset().length;
  const entropyBits = charsetSize > 0 ? Math.round(length * Math.log2(charsetSize)) : 0;
  const strengthLabel =
    entropyBits >= 80
      ? { text: 'Very Strong', color: 'text-emerald-700 dark:text-emerald-400', bar: 'bg-emerald-500 w-full' }
      : entropyBits >= 60
        ? { text: 'Strong', color: 'text-sky-700 dark:text-sky-400', bar: 'bg-sky-500 w-3/4' }
        : entropyBits >= 40
          ? { text: 'Moderate', color: 'text-amber-700 dark:text-amber-400', bar: 'bg-amber-500 w-1/2' }
          : { text: 'Weak', color: 'text-red-700 dark:text-red-400', bar: 'bg-red-500 w-1/4' };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-purple-200 bg-purple-50/50 p-5 dark:border-purple-900 dark:bg-purple-950/30">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1 overflow-x-auto rounded-lg border border-slate-200 bg-white px-4 py-3 font-mono text-base font-semibold tracking-wide text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white">
            {password || 'Select at least one character type'}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <CopyButton text={password} label="Copy" />
            <button
              type="button"
              onClick={handleGenerate}
              className="inline-flex items-center gap-1.5 rounded-lg bg-purple-700 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-800 dark:bg-purple-600"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Generate</span>
            </button>
          </div>
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between text-xs">
            <span className={`font-semibold ${strengthLabel.color}`}>{strengthLabel.text}</span>
            <span className="tabular-nums text-slate-600 dark:text-slate-400">
              {entropyBits} bits of entropy
            </span>
          </div>
          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div className={`h-full transition-all duration-150 ${strengthLabel.bar}`} />
          </div>
        </div>
      </div>

      {/* Settings */}
      <div className="space-y-4 rounded-xl border border-slate-200 bg-sky-50/40 p-5 dark:border-slate-800 dark:bg-slate-900/50">
        <div>
          <div className="flex items-center justify-between text-sm font-medium text-slate-700 dark:text-slate-300">
            <label htmlFor="pw-length">Password Length</label>
            <span className="tabular-nums font-bold text-purple-700 dark:text-purple-300">
              {length} characters
            </span>
          </div>
          <input
            id="pw-length"
            type="range"
            min={6}
            max={64}
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
            className="mt-2 w-full accent-purple-700"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={useUpper}
              onChange={(e) => setUseUpper(e.target.checked)}
              className="h-4 w-4 rounded text-purple-700"
            />
            <span>Uppercase (A–Z)</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={useLower}
              onChange={(e) => setUseLower(e.target.checked)}
              className="h-4 w-4 rounded text-purple-700"
            />
            <span>Lowercase (a–z)</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={useNumbers}
              onChange={(e) => setUseNumbers(e.target.checked)}
              className="h-4 w-4 rounded text-purple-700"
            />
            <span>Numbers (0–9)</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={useSymbols}
              onChange={(e) => setUseSymbols(e.target.checked)}
              className="h-4 w-4 rounded text-purple-700"
            />
            <span>Symbols (!@#$...)</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={excludeAmbiguous}
              onChange={(e) => setExcludeAmbiguous(e.target.checked)}
              className="h-4 w-4 rounded text-purple-700"
            />
            <span>Exclude Ambiguous (0, O, 1, l, I)</span>
          </label>
        </div>

        <div className="pt-2">
          <button
            type="button"
            disabled={!charsetSize}
            onClick={() => {
              const cs = buildCharset();
              setBulkList(Array.from({ length: 5 }, () => generateOne(cs)));
            }}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-purple-400 hover:text-purple-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            Generate 5 Passwords at Once
          </button>
        </div>
      </div>

      {bulkList.length > 0 && (
        <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-semibold text-slate-500 uppercase">Bulk Passwords</p>
          {bulkList.map((pw, idx) => (
            <div
              key={`${pw}-${idx}`}
              className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-950"
            >
              <code className="truncate font-mono text-xs text-slate-800 dark:text-slate-200">
                {pw}
              </code>
              <CopyButton text={pw} label="Copy" className="px-2.5 py-1 text-xs" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
