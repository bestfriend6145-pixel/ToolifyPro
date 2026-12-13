import { Download, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { CopyButton } from '../../components/common/CopyButton';
import { downloadTextFile } from '../../utils/fileHelpers';

type CaseType =
  | 'upper'
  | 'lower'
  | 'sentence'
  | 'title'
  | 'camel'
  | 'pascal'
  | 'snake'
  | 'kebab'
  | 'constant'
  | 'alternating'
  | 'inverse';

const CASE_ACTIONS: { id: CaseType; label: string }[] = [
  { id: 'sentence', label: 'Sentence case' },
  { id: 'lower', label: 'lowercase' },
  { id: 'upper', label: 'UPPERCASE' },
  { id: 'title', label: 'Title Case' },
  { id: 'camel', label: 'camelCase' },
  { id: 'pascal', label: 'PascalCase' },
  { id: 'snake', label: 'snake_case' },
  { id: 'kebab', label: 'kebab-case' },
  { id: 'constant', label: 'CONSTANT_CASE' },
  { id: 'alternating', label: 'aLtErNaTiNg' },
  { id: 'inverse', label: 'InVeRsE cAsE' },
];

function splitWords(input: string): string[] {
  return input
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function convertCase(input: string, type: CaseType): string {
  switch (type) {
    case 'upper':
      return input.toUpperCase();
    case 'lower':
      return input.toLowerCase();
    case 'sentence':
      return input
        .toLowerCase()
        .replace(/(^\s*\w|[.!?]\s+\w)/g, (c) => c.toUpperCase());
    case 'title':
      return input
        .toLowerCase()
        .replace(/\b\w/g, (c) => c.toUpperCase());
    case 'camel': {
      const words = splitWords(input);
      return words
        .map((w, i) =>
          i === 0
            ? w.toLowerCase()
            : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
        )
        .join('');
    }
    case 'pascal': {
      const words = splitWords(input);
      return words
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join('');
    }
    case 'snake':
      return splitWords(input)
        .map((w) => w.toLowerCase())
        .join('_');
    case 'kebab':
      return splitWords(input)
        .map((w) => w.toLowerCase())
        .join('-');
    case 'constant':
      return splitWords(input)
        .map((w) => w.toUpperCase())
        .join('_');
    case 'alternating':
      return Array.from(input)
        .map((ch, idx) => (idx % 2 === 0 ? ch.toLowerCase() : ch.toUpperCase()))
        .join('');
    case 'inverse':
      return Array.from(input)
        .map((ch) => (ch === ch.toUpperCase() ? ch.toLowerCase() : ch.toUpperCase()))
        .join('');
  }
}

export function CaseConverterTool() {
  const [text, setText] = useState('');
  const [lastCase, setLastCase] = useState<CaseType | null>(null);

  const handleConvert = (type: CaseType) => {
    setText((prev) => convertCase(prev, type));
    setLastCase(type);
  };

  return (
    <div className="space-y-5">
      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="case-converter-input"
            className="text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Enter text to transform
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <CopyButton text={text} label="Copy Output" />
            <button
              type="button"
              disabled={!text}
              onClick={() => downloadTextFile(text, 'converted-case.txt')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-purple-300 hover:text-purple-700 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-300"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download .txt</span>
            </button>
            <button
              type="button"
              disabled={!text}
              onClick={() => {
                setText('');
                setLastCase(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-red-300 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-300"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>
        </div>

        <textarea
          id="case-converter-input"
          rows={8}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type or paste text here, then select a case format below..."
          className="w-full rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-900 focus:border-purple-600 focus:ring-2 focus:ring-purple-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
      </div>

      <div>
        <p className="mb-2.5 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
          Choose Target Format
        </p>
        <div className="flex flex-wrap gap-2">
          {CASE_ACTIONS.map((action) => (
            <button
              key={action.id}
              type="button"
              disabled={!text.trim()}
              onClick={() => handleConvert(action.id)}
              className={`rounded-lg border px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                lastCase === action.id
                  ? 'border-purple-600 bg-purple-700 text-white dark:border-purple-500 dark:bg-purple-600'
                  : 'border-slate-200 bg-sky-50/50 text-slate-800 hover:border-purple-400 hover:bg-purple-50 hover:text-purple-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-purple-500'
              }`}
            >
              {action.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
