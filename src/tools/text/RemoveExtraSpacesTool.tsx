import { Download, RotateCcw, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CopyButton } from '../../components/common/CopyButton';
import { downloadTextFile } from '../../utils/fileHelpers';

const MESSY_SAMPLE = `   Hello    world!   This    sentence   has    far   too   many   spaces.   

   
   And   here    is    another    line\t\twith   tabs   and   trailing   spaces.   `;

export function RemoveExtraSpacesTool() {
  const [input, setInput] = useState('');
  const [collapseSpaces, setCollapseSpaces] = useState(true);
  const [trimLines, setTrimLines] = useState(true);
  const [removeBlankLines, setRemoveBlankLines] = useState(true);
  const [tabsToSpaces, setTabsToSpaces] = useState(true);
  const [removeLineBreaks, setRemoveLineBreaks] = useState(false);

  const cleaned = useMemo(() => {
    if (!input) return '';
    let result = input;
    if (tabsToSpaces) {
      result = result.replace(/\t+/g, ' ');
    }
    if (removeLineBreaks) {
      result = result.replace(/(\r\n|\r|\n)+/g, ' ');
    }
    if (trimLines) {
      result = result
        .split(/\r\n|\r|\n/)
        .map((line) => line.trim())
        .join('\n');
    }
    if (collapseSpaces) {
      result = result.replace(/ {2,}/g, ' ');
    }
    if (removeBlankLines && !removeLineBreaks) {
      result = result
        .split('\n')
        .filter((line) => line.trim().length > 0)
        .join('\n');
    }
    return result.trim();
  }, [input, collapseSpaces, trimLines, removeBlankLines, tabsToSpaces, removeLineBreaks]);

  const removedChars = Math.max(0, input.length - cleaned.length);

  return (
    <div className="space-y-6">
      {/* Options */}
      <div className="rounded-xl border border-slate-200 bg-sky-50/40 p-4 dark:border-slate-800 dark:bg-slate-900/50">
        <p className="mb-3 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
          Cleanup Rules
        </p>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          <CheckboxOption
            label="Collapse multiple spaces"
            checked={collapseSpaces}
            onChange={setCollapseSpaces}
          />
          <CheckboxOption
            label="Trim leading & trailing spaces"
            checked={trimLines}
            onChange={setTrimLines}
          />
          <CheckboxOption
            label="Remove blank lines"
            checked={removeBlankLines}
            onChange={setRemoveBlankLines}
          />
          <CheckboxOption
            label="Convert tabs to spaces"
            checked={tabsToSpaces}
            onChange={setTabsToSpaces}
          />
          <CheckboxOption
            label="Join all lines into one paragraph"
            checked={removeLineBreaks}
            onChange={setRemoveLineBreaks}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <label
              htmlFor="spaces-input"
              className="text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Input Text
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setInput(MESSY_SAMPLE)}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-purple-300 hover:text-purple-700 dark:border-slate-700 dark:text-slate-300"
              >
                Sample
              </button>
              <button
                type="button"
                disabled={!input}
                onClick={() => setInput('')}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-red-300 hover:text-red-600 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Clear</span>
              </button>
            </div>
          </div>
          <textarea
            id="spaces-input"
            rows={9}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste messy text with extra spaces or blank lines..."
            className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-sm text-slate-900 focus:border-purple-600 focus:ring-2 focus:ring-purple-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300">
              <Sparkles className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              <span>Cleaned Output</span>
              {input && (
                <span className="tabular-nums text-xs text-emerald-700 dark:text-emerald-400">
                  (-{removedChars} chars)
                </span>
              )}
            </span>
            <div className="flex items-center gap-2">
              <CopyButton text={cleaned} label="Copy" />
              <button
                type="button"
                disabled={!cleaned}
                onClick={() => downloadTextFile(cleaned, 'cleaned-text.txt')}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-purple-300 hover:text-purple-700 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download</span>
              </button>
            </div>
          </div>
          <textarea
            readOnly
            rows={9}
            value={cleaned}
            placeholder="Cleaned text appears here automatically..."
            aria-label="Cleaned output text"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>
      </div>
    </div>
  );
}

function CheckboxOption({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 rounded border-slate-300 text-purple-700 focus:ring-purple-600"
      />
      <span>{label}</span>
    </label>
  );
}
