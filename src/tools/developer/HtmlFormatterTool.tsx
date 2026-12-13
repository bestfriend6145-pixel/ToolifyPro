import { Download, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { CopyButton } from '../../components/common/CopyButton';
import { downloadTextFile } from '../../utils/fileHelpers';

const VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link',
  'meta', 'param', 'source', 'track', 'wbr',
]);

const SAMPLE_HTML = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Example Page</title></head><body><header class="site-header"><h1>ToolifyPro</h1><nav><a href="/">Home</a><a href="/tools">Tools</a></nav></header><main><section><p>Fast, clean online utilities.</p><img src="preview.png" alt="Preview"></section></main></body></html>`;

function formatHtml(html: string, indentSize: number): string {
  const indentUnit = ' '.repeat(indentSize);
  const tokens = html
    .replace(/>\s+</g, '><')
    .trim()
    .split(/(<[^>]+>)/g)
    .filter((t) => t.trim().length > 0);

  let depth = 0;
  const lines: string[] = [];

  for (const token of tokens) {
    if (token.startsWith('</')) {
      depth = Math.max(0, depth - 1);
      lines.push(`${indentUnit.repeat(depth)}${token}`);
    } else if (token.startsWith('<!') || token.startsWith('<?')) {
      lines.push(`${indentUnit.repeat(depth)}${token}`);
    } else if (token.startsWith('<')) {
      const tagMatch = token.match(/^<\s*([a-zA-Z0-9-]+)/);
      const tagName = tagMatch ? tagMatch[1].toLowerCase() : '';
      const isSelfClosing = token.endsWith('/>') || VOID_TAGS.has(tagName);
      lines.push(`${indentUnit.repeat(depth)}${token}`);
      if (!isSelfClosing) {
        depth += 1;
      }
    } else {
      lines.push(`${indentUnit.repeat(depth)}${token.trim()}`);
    }
  }

  return lines.join('\n');
}

function minifyHtml(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\s+/g, ' ')
    .replace(/>\s+</g, '><')
    .trim();
}

export function HtmlFormatterTool() {
  const [input, setInput] = useState(SAMPLE_HTML);
  const [output, setOutput] = useState('');
  const [indentSize, setIndentSize] = useState<2 | 4>(2);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-sky-50/40 p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!input.trim()}
            onClick={() => setOutput(formatHtml(input, indentSize))}
            className="rounded-lg bg-purple-700 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-800 disabled:opacity-50 dark:bg-purple-600 dark:hover:bg-purple-500"
          >
            Format HTML
          </button>
          <button
            type="button"
            disabled={!input.trim()}
            onClick={() => setOutput(minifyHtml(input))}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:border-purple-400 hover:text-purple-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            Minify HTML
          </button>
        </div>

        <label className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
          <span>Indent:</span>
          <select
            value={indentSize}
            onChange={(e) => setIndentSize(Number(e.target.value) as 2 | 4)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value={2}>2 Spaces</option>
            <option value={4}>4 Spaces</option>
          </select>
        </label>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="html-input"
              className="text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Raw HTML Input
            </label>
            <button
              type="button"
              onClick={() => {
                setInput('');
                setOutput('');
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-red-600 dark:text-slate-400"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>
          <textarea
            id="html-input"
            rows={12}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
            placeholder="<div><p>Paste messy HTML...</p></div>"
            className="w-full rounded-xl border border-slate-200 bg-white p-3.5 font-mono text-xs leading-relaxed text-slate-900 focus:border-purple-600 focus:ring-2 focus:ring-purple-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Formatted HTML Output
            </span>
            <div className="flex items-center gap-2">
              <CopyButton text={output} label="Copy HTML" />
              <button
                type="button"
                disabled={!output}
                onClick={() => downloadTextFile(output, 'formatted.html', 'text/html')}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-purple-300 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download .html</span>
              </button>
            </div>
          </div>
          <textarea
            readOnly
            rows={12}
            value={output}
            spellCheck={false}
            aria-label="Formatted HTML output"
            placeholder="Click Format HTML or Minify HTML..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs leading-relaxed text-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>
      </div>
    </div>
  );
}
