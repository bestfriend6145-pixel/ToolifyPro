import React from 'react';
import { AdUnit } from '../ads/AdUnit';

interface ArticleContentRendererProps {
  content: string;
  insertAdAfterParagraph?: number;
}

type Block =
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'quote'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'code'; text: string }
  | { type: 'paragraph'; text: string };

function parseContentBlocks(raw: string): Block[] {
  const lines = raw.replace(/\r\n/g, '\n').split('\n');
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    if (trimmed.startsWith('```')) {
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1;
      blocks.push({ type: 'code', text: codeLines.join('\n') });
      continue;
    }

    if (trimmed.startsWith('### ')) {
      blocks.push({ type: 'h3', text: trimmed.slice(4).trim() });
      i += 1;
      continue;
    }

    if (trimmed.startsWith('## ')) {
      blocks.push({ type: 'h2', text: trimmed.slice(3).trim() });
      i += 1;
      continue;
    }

    if (trimmed.startsWith('> ')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('> ')) {
        quoteLines.push(lines[i].trim().slice(2).trim());
        i += 1;
      }
      blocks.push({ type: 'quote', text: quoteLines.join(' ') });
      continue;
    }

    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      const items: string[] = [];
      while (
        i < lines.length &&
        (lines[i].trim().startsWith('- ') || lines[i].trim().startsWith('* '))
      ) {
        items.push(lines[i].trim().slice(2).trim());
        i += 1;
      }
      blocks.push({ type: 'list', items });
      continue;
    }

    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith('## ') &&
      !lines[i].trim().startsWith('### ') &&
      !lines[i].trim().startsWith('> ') &&
      !lines[i].trim().startsWith('- ') &&
      !lines[i].trim().startsWith('* ') &&
      !lines[i].trim().startsWith('```')
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    blocks.push({ type: 'paragraph', text: paraLines.join(' ') });
  }

  return blocks;
}

function renderInlineFormatting(text: string): React.ReactNode[] {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="rounded bg-sky-50 px-1.5 py-0.5 font-mono text-[0.9em] text-purple-800 dark:bg-slate-800 dark:text-purple-300"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-900 dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function ArticleContentRenderer({
  content,
  insertAdAfterParagraph = 2,
}: ArticleContentRendererProps) {
  const blocks = parseContentBlocks(content);
  let paragraphCount = 0;
  let adInserted = false;

  return (
    <div className="space-y-5 text-base leading-relaxed text-slate-700 dark:text-slate-300">
      {blocks.map((block, index) => {
        let shouldShowAdAfter = false;
        if (block.type === 'paragraph') {
          paragraphCount += 1;
          if (!adInserted && paragraphCount === insertAdAfterParagraph) {
            shouldShowAdAfter = true;
            adInserted = true;
          }
        }

        let node: React.ReactNode;
        switch (block.type) {
          case 'h2':
            node = (
              <h2 className="font-display pt-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {renderInlineFormatting(block.text)}
              </h2>
            );
            break;
          case 'h3':
            node = (
              <h3 className="font-display pt-2 text-xl font-semibold text-slate-900 dark:text-white">
                {renderInlineFormatting(block.text)}
              </h3>
            );
            break;
          case 'quote':
            node = (
              <blockquote className="rounded-xl border border-purple-200 bg-purple-50/50 px-5 py-4 text-slate-800 italic dark:border-purple-900/70 dark:bg-purple-950/30 dark:text-slate-200">
                {renderInlineFormatting(block.text)}
              </blockquote>
            );
            break;
          case 'list':
            node = (
              <ul className="list-disc space-y-2 pl-6 text-slate-700 marker:text-purple-600 dark:text-slate-300 dark:marker:text-purple-400">
                {block.items.map((item, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {renderInlineFormatting(item)}
                  </li>
                ))}
              </ul>
            );
            break;
          case 'code':
            node = (
              <pre className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100 dark:border-slate-800">
                <code>{block.text}</code>
              </pre>
            );
            break;
          case 'paragraph':
            node = <p className="leading-7">{renderInlineFormatting(block.text)}</p>;
            break;
        }

        return (
          <React.Fragment key={index}>
            {node}
            {shouldShowAdAfter && <AdUnit placement="inArticle" className="my-8" />}
          </React.Fragment>
        );
      })}
    </div>
  );
}
