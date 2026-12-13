import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getCategoryById, ToolDefinition } from '../../data/toolsRegistry';
import { ToolIcon } from './ToolIcon';

interface ToolCardProps {
  tool: ToolDefinition;
  showCategory?: boolean;
}

export function ToolCard({ tool, showCategory = true }: ToolCardProps) {
  const category = getCategoryById(tool.categoryId);

  return (
    <Link
      to={`/tools/${tool.slug}`}
      className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-all duration-150 hover:-translate-y-0.5 hover:border-purple-400 hover:bg-sky-50/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-purple-500/70 dark:hover:bg-slate-800/80"
    >
      <div>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-purple-700 transition-colors duration-150 group-hover:bg-purple-600 group-hover:text-white dark:bg-sky-950/60 dark:text-purple-300 dark:group-hover:bg-purple-600 dark:group-hover:text-white">
            <ToolIcon name={tool.iconName} className="h-5 w-5" />
          </div>

          {showCategory && category && (
            <span className="truncate text-xs font-medium text-slate-500 dark:text-slate-400">
              {category.shortName}
              {tool.isRecent ? ' · New' : ''}
            </span>
          )}
        </div>

        <h3 className="font-display text-base font-semibold text-slate-900 transition-colors group-hover:text-purple-700 dark:text-slate-100 dark:group-hover:text-purple-300">
          {tool.title}
        </h3>

        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {tool.shortDescription}
        </p>
      </div>

      <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-purple-700 dark:text-purple-400">
        <span>Open tool</span>
        <ArrowRight
          className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </div>
    </Link>
  );
}
