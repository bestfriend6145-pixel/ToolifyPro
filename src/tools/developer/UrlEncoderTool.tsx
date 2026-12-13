import { AlertCircle, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CopyButton } from '../../components/common/CopyButton';

const SAMPLE_URL = 'https://toolifypro.com/search?q=free online tools&category=developer tools&page=1';

export function UrlEncoderTool() {
  const [input, setInput] = useState(SAMPLE_URL);
  const [output, setOutput] = useState(() => encodeURIComponent(SAMPLE_URL));
  const [error, setError] = useState('');

  const handleAction = (action: 'encodeComponent' | 'encodeUri' | 'decode') => {
    setError('');
    if (!input) {
      setOutput('');
      return;
    }
    try {
      if (action === 'encodeComponent') {
        setOutput(encodeURIComponent(input));
      } else if (action === 'encodeUri') {
        setOutput(encodeURI(input));
      } else {
        setOutput(decodeURIComponent(input.replace(/\+/g, ' ')));
      }
    } catch {
      setError('Malformed percent-encoded sequence. Check for incomplete % escape characters.');
    }
  };

  const parsedUrl = useMemo(() => {
    const candidate = input.trim();
    if (!candidate) return null;
    try {
      const url = new URL(candidate);
      const params = Array.from(url.searchParams.entries());
      return {
        protocol: url.protocol,
        host: url.host,
        pathname: url.pathname,
        hash: url.hash,
        params,
      };
    } catch {
      return null;
    }
  }, [input]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-sky-50/40 p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
        <button
          type="button"
          onClick={() => handleAction('encodeComponent')}
          className="rounded-lg bg-purple-700 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-800 dark:bg-purple-600 dark:hover:bg-purple-500"
        >
          Encode Component
        </button>
        <button
          type="button"
          onClick={() => handleAction('encodeUri')}
          className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:border-purple-400 hover:text-purple-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          Encode Full URL
        </button>
        <button
          type="button"
          onClick={() => handleAction('decode')}
          className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:border-purple-400 hover:text-purple-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          Decode URL
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="url-input"
              className="text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Input URL or Text
            </label>
            <button
              type="button"
              onClick={() => {
                setInput('');
                setOutput('');
                setError('');
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-red-600 dark:text-slate-400"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>
          <textarea
            id="url-input"
            rows={7}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
            placeholder="https://example.com/search?q=hello world"
            className="w-full rounded-xl border border-slate-200 bg-white p-3.5 font-mono text-xs leading-relaxed text-slate-900 focus:border-purple-600 focus:ring-2 focus:ring-purple-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Result
            </span>
            <CopyButton text={output} label="Copy Output" />
          </div>
          <textarea
            readOnly
            rows={7}
            value={output}
            spellCheck={false}
            aria-label="Encoded or decoded URL output"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs leading-relaxed text-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      {/* Live Query Parameter Parser */}
      {parsedUrl && (
        <div className="rounded-xl border border-slate-200 bg-sky-50/40 p-5 dark:border-slate-800 dark:bg-slate-900/50">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Parsed URL Breakdown
          </h3>
          <div className="mt-3 grid grid-cols-1 gap-2 text-xs sm:grid-cols-3">
            <div className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-950">
              <span className="text-slate-500">Host</span>
              <p className="mt-0.5 truncate font-mono font-medium text-slate-900 dark:text-slate-100">
                {parsedUrl.host}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-950">
              <span className="text-slate-500">Path</span>
              <p className="mt-0.5 truncate font-mono font-medium text-slate-900 dark:text-slate-100">
                {parsedUrl.pathname}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-950">
              <span className="text-slate-500">Protocol</span>
              <p className="mt-0.5 truncate font-mono font-medium text-slate-900 dark:text-slate-100">
                {parsedUrl.protocol}
              </p>
            </div>
          </div>

          {parsedUrl.params.length > 0 && (
            <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Query Key</th>
                    <th className="px-3 py-2 font-semibold">Decoded Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {parsedUrl.params.map(([k, v], idx) => (
                    <tr key={`${k}-${idx}`}>
                      <td className="px-3 py-2 font-mono font-medium text-purple-700 dark:text-purple-300">
                        {k}
                      </td>
                      <td className="px-3 py-2 font-mono text-slate-800 dark:text-slate-200">
                        {v}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
