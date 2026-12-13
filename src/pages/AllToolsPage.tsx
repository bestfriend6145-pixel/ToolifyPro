import { Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AdUnit } from '../components/ads/AdUnit';
import { ToolCard } from '../components/common/ToolCard';
import { SeoHead } from '../components/seo/SeoHead';
import { CategoryId, TOOL_CATEGORIES, TOOLS_LIST } from '../data/toolsRegistry';

export function AllToolsPage() {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | CategoryId>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOLS_LIST.filter((tool) => {
      const catOk = selectedCategory === 'all' || tool.categoryId === selectedCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        tool.title.toLowerCase().includes(q) ||
        tool.shortDescription.toLowerCase().includes(q) ||
        tool.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [query, selectedCategory]);

  return (
    <>
      <SeoHead
        title="All Online Tools Directory"
        description={`Browse all ${TOOLS_LIST.length} free online tools for text editing, image optimization, PDF merging and splitting, calculators, and developer utilities.`}
        canonicalPath="/tools"
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            All Online Tools
          </h1>
          <p className="mt-2 text-base text-slate-600 dark:text-slate-400">
            Explore all {TOOLS_LIST.length} free browser-based utilities across 6 categories.
          </p>
        </div>

        {/* Search & Filter Controls */}
        <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full max-w-md">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter tools by name or keyword..."
              aria-label="Filter tools"
              className="h-11 w-full rounded-xl border border-slate-200 bg-white pr-10 pl-10 text-sm text-slate-900 focus:border-purple-600 focus:ring-2 focus:ring-purple-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`rounded-lg px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-purple-700 text-white dark:bg-purple-600'
                  : 'bg-sky-50 text-slate-700 hover:bg-sky-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              All ({TOOLS_LIST.length})
            </button>
            {TOOL_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`rounded-lg px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedCategory === cat.id
                    ? 'bg-purple-700 text-white dark:bg-purple-600'
                    : 'bg-sky-50 text-slate-700 hover:bg-sky-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {cat.shortName}
              </button>
            ))}
          </div>
        </div>

        <AdUnit placement="inContent" />

        {filtered.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-xl border border-slate-200 bg-sky-50/40 p-10 text-center dark:border-slate-800 dark:bg-slate-900">
            <p className="font-display text-base font-semibold text-slate-900 dark:text-white">
              No tools match your search
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedCategory('all');
              }}
              className="mt-3 rounded-lg bg-purple-700 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-800"
            >
              Show All Tools
            </button>
          </div>
        )}
      </div>
    </>
  );
}
