import { AlertCircle, CheckCircle2, Download, RotateCcw, Upload } from 'lucide-react';
import React, { useState } from 'react';
import { CopyButton } from '../../components/common/CopyButton';
import { downloadTextFile, formatBytes } from '../../utils/fileHelpers';

const SAMPLE_JSON = `{
  "product": "ToolifyPro",
  "version": 1,
  "free": true,
  "categories": ["Text", "Image", "PDF", "Calculators", "Developer"],
  "privacy": {
    "clientSide": true,
    "serverUploads": false
  }
}`;

function sortObjectKeys(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortObjectKeys);
  }
  if (value !== null && typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    return Object.keys(obj)
      .sort((a, b) => a.localeCompare(b))
      .reduce<Record<string, unknown>>((acc, key) => {
        acc[key] = sortObjectKeys(obj[key]);
        return acc;
      }, {});
  }
  return value;
}

export function JsonFormatterTool() {
  const [input, setInput] = useState(SAMPLE_JSON);
  const [output, setOutput] = useState('');
  const [indent, setIndent] = useState<'2' | '4' | 'tab'>('2');
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const getIndentValue = () => (indent === 'tab' ? '\t' : Number(indent));

  const processJson = (mode: 'format' | 'minify' | 'sort') => {
    setError('');
    setStatusMessage('');
    if (!input.trim()) {
      setError('Please enter JSON data to process.');
      return;
    }

    try {
      const parsed = JSON.parse(input);
      const data = mode === 'sort' ? sortObjectKeys(parsed) : parsed;
      const formatted =
        mode === 'minify'
          ? JSON.stringify(data)
          : JSON.stringify(data, null, getIndentValue());
      setOutput(formatted);
      setStatusMessage(
        mode === 'minify'
          ? 'Valid JSON minified successfully.'
          : mode === 'sort'
            ? 'Valid JSON formatted with keys sorted alphabetically.'
            : 'Valid JSON formatted successfully.'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Invalid JSON syntax.';
      setError(`Syntax Error: ${msg}`);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setInput(reader.result);
        setError('');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-5">
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-sky-50/40 p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => processJson('format')}
            className="rounded-lg bg-purple-700 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-800 dark:bg-purple-600 dark:hover:bg-purple-500"
          >
            Format / Validate
          </button>
          <button
            type="button"
            onClick={() => processJson('minify')}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:border-purple-400 hover:text-purple-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            Minify
          </button>
          <button
            type="button"
            onClick={() => processJson('sort')}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:border-purple-400 hover:text-purple-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            Sort Keys
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
            <span>Indent:</span>
            <select
              value={indent}
              onChange={(e) => setIndent(e.target.value as '2' | '4' | 'tab')}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="2">2 Spaces</option>
              <option value="4">4 Spaces</option>
              <option value="tab">Tab</option>
            </select>
          </label>

          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-purple-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Upload .json</span>
            <input type="file" accept=".json,application/json" onChange={handleFileUpload} className="sr-only" />
          </label>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {statusMessage && !error && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{statusMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="json-input"
              className="text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Input JSON ({formatBytes(new TextEncoder().encode(input).length)})
            </label>
            <button
              type="button"
              onClick={() => {
                setInput('');
                setOutput('');
                setError('');
                setStatusMessage('');
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-red-600 dark:text-slate-400"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>
          <textarea
            id="json-input"
            rows={13}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
            placeholder='{"hello": "world"}'
            className="w-full rounded-xl border border-slate-200 bg-white p-3.5 font-mono text-xs leading-relaxed text-slate-900 focus:border-purple-600 focus:ring-2 focus:ring-purple-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Formatted Output ({formatBytes(new TextEncoder().encode(output).length)})
            </span>
            <div className="flex items-center gap-2">
              <CopyButton text={output} label="Copy JSON" />
              <button
                type="button"
                disabled={!output}
                onClick={() => downloadTextFile(output, 'formatted.json', 'application/json')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-purple-300 hover:text-purple-700 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download .json</span>
              </button>
            </div>
          </div>
          <textarea
            readOnly
            rows={13}
            value={output}
            spellCheck={false}
            aria-label="Formatted JSON output"
            placeholder="Click Format / Validate to view result..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs leading-relaxed text-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>
      </div>
    </div>
  );
}
