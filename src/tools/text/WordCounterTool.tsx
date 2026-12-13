import { Download, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CopyButton } from '../../components/common/CopyButton';
import { downloadTextFile } from '../../utils/fileHelpers';

const SAMPLE_TEXT = `ToolifyPro brings everyday text, image, PDF, calculator, and developer utilities directly to your web browser. Because every tool executes locally on your device, your drafts, documents, and code snippets remain completely private.

Clean writing starts with clarity. Track word counts, inspect reading time, and review keyword balance before publishing articles, essays, or documentation.`;

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'that', 'with', 'this', 'from', 'your', 'are', 'was', 'were',
  'have', 'has', 'had', 'not', 'but', 'you', 'all', 'can', 'her', 'his', 'our', 'out',
  'one', 'two', 'into', 'they', 'them', 'will', 'what', 'when', 'which', 'their',
]);

export function WordCounterTool() {
  const [text, setText] = useState('');

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const wordsArray = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
    const wordCount = wordsArray.length;
    const charCount = text.length;
    const charNoSpaces = text.replace(/\s/g, '').length;
    const sentences = trimmed
      ? trimmed.split(/[.!?]+(?:\s|$)/).filter((s) => s.trim().length > 0).length
      : 0;
    const paragraphs = trimmed
      ? trimmed.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length
      : 0;
    const readingSeconds = Math.ceil((wordCount / 200) * 60);
    const speakingSeconds = Math.ceil((wordCount / 130) * 60);

    const freq = new Map<string, number>();
    for (const raw of wordsArray) {
      const cleaned = raw.toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, '');
      if (cleaned.length >= 3 && !STOP_WORDS.has(cleaned)) {
        freq.set(cleaned, (freq.get(cleaned) || 0) + 1);
      }
    }

    const topKeywords = Array.from(freq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([word, count]) => ({
        word,
        count,
        density: wordCount > 0 ? ((count / wordCount) * 100).toFixed(1) : '0.0',
      }));

    return {
      wordCount,
      charCount,
      charNoSpaces,
      sentences,
      paragraphs,
      readingTime: formatDuration(readingSeconds),
      speakingTime: formatDuration(speakingSeconds),
      topKeywords,
    };
  }, [text]);

  return (
    <div className="space-y-6">
      {/* Live Stats Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <StatBox label="Words" value={stats.wordCount} highlight />
        <StatBox label="Characters" value={stats.charCount} />
        <StatBox label="No Spaces" value={stats.charNoSpaces} />
        <StatBox label="Sentences" value={stats.sentences} />
        <StatBox label="Paragraphs" value={stats.paragraphs} />
        <StatBox label="Reading Time" value={stats.readingTime} isText />
      </div>

      {/* Text Editor */}
      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="word-counter-input"
            className="text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Enter or paste your text
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setText(SAMPLE_TEXT)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-purple-300 hover:text-purple-700 dark:border-slate-700 dark:text-slate-300 dark:hover:border-purple-500"
            >
              Load Sample
            </button>
            <CopyButton text={text} label="Copy Text" />
            <button
              type="button"
              disabled={!text}
              onClick={() => downloadTextFile(text, 'toolifypro-text.txt')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-purple-300 hover:text-purple-700 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-300"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export .txt</span>
            </button>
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
          id="word-counter-input"
          rows={10}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Start typing or paste your article, essay, or notes here..."
          className="w-full rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-900 focus:border-purple-600 focus:ring-2 focus:ring-purple-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
      </div>

      {/* Speaking time & Top Keywords */}
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-sky-50/40 p-5 md:grid-cols-2 dark:border-slate-800 dark:bg-slate-900/50">
        <div>
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Estimated Pace
          </h3>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">Silent Reading (200 wpm)</dt>
              <dd className="tabular-nums font-semibold text-slate-900 dark:text-white">
                {stats.readingTime}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">Speaking Pace (130 wpm)</dt>
              <dd className="tabular-nums font-semibold text-slate-900 dark:text-white">
                {stats.speakingTime}
              </dd>
            </div>
          </dl>
        </div>

        <div>
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Top Keywords
          </h3>
          {stats.topKeywords.length > 0 ? (
            <div className="mt-3 space-y-1.5 text-sm">
              {stats.topKeywords.map((kw) => (
                <div key={kw.word} className="flex items-center justify-between">
                  <span className="font-mono text-xs text-slate-800 dark:text-slate-200">
                    {kw.word}
                  </span>
                  <span className="tabular-nums text-xs text-slate-500 dark:text-slate-400">
                    {kw.count}× ({kw.density}%)
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
              Type at least a few words to see keyword density.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function formatDuration(totalSeconds: number): string {
  if (totalSeconds <= 0) return '0 sec';
  if (totalSeconds < 60) return `${totalSeconds} sec`;
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return secs > 0 ? `${mins}m ${secs}s` : `${mins} min`;
}

function StatBox({
  label,
  value,
  highlight = false,
  isText = false,
}: {
  label: string;
  value: number | string;
  highlight?: boolean;
  isText?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border p-3.5 ${
        highlight
          ? 'border-purple-200 bg-purple-50/60 dark:border-purple-900 dark:bg-purple-950/40'
          : 'border-slate-200 bg-sky-50/40 dark:border-slate-800 dark:bg-slate-900'
      }`}
    >
      <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</div>
      <div
        className={`font-display mt-1 text-xl font-bold ${isText ? '' : 'tabular-nums'} ${
          highlight ? 'text-purple-700 dark:text-purple-300' : 'text-slate-900 dark:text-white'
        }`}
      >
        {value}
      </div>
    </div>
  );
}
