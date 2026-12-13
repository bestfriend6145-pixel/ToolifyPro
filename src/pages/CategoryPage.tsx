import { ChevronRight } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { AdUnit } from '../components/ads/AdUnit';
import { ToolCard } from '../components/common/ToolCard';
import { ToolIcon } from '../components/common/ToolIcon';
import { SeoHead } from '../components/seo/SeoHead';
import {
  getCategoryById,
  getToolsByCategory,
  TOOL_CATEGORIES,
} from '../data/toolsRegistry';

export function CategoryPage() {
  const { categoryId } = useParams<{ categoryId: string }>();
  const category = categoryId ? getCategoryById(categoryId) : undefined;

  if (!category) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <SeoHead
          title="Category Not Found"
          description="The requested tool category could not be found on ToolifyPro."
        />
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Category Not Found
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Browse all available categories and tools in our directory.
        </p>
        <Link
          to="/tools"
          className="mt-6 inline-flex rounded-lg bg-purple-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-purple-800"
        >
          View All Tools
        </Link>
      </div>
    );
  }

  const tools = getToolsByCategory(category.id);

  return (
    <>
      <SeoHead
        title={`${category.name} – Free Online Utilities`}
        description={category.description}
        canonicalPath={`/category/${category.id}`}
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Link to="/" className="hover:text-purple-700 dark:hover:text-purple-300">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <Link to="/tools" className="hover:text-purple-700 dark:hover:text-purple-300">
            Tools
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="font-medium text-slate-900 dark:text-slate-100">{category.name}</span>
        </nav>

        <div className="flex flex-col gap-8 lg:flex-row">
          <div className="min-w-0 flex-1">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300">
                <ToolIcon name={category.iconName} className="h-6 w-6" />
              </div>
              <div>
                <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {category.name}
                </h1>
                <p className="mt-1.5 text-base text-slate-600 dark:text-slate-400">
                  {category.description}
                </p>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {tools.map((tool) => (
                <ToolCard key={tool.slug} tool={tool} showCategory={false} />
              ))}
            </div>

            <AdUnit placement="inContent" className="mt-8" />

            <div className="mt-10 border-t border-slate-200 pt-8 dark:border-slate-800">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Explore Other Categories
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {TOOL_CATEGORIES.filter((c) => c.id !== category.id).map((c) => (
                  <Link
                    key={c.id}
                    to={`/category/${c.id}`}
                    className="rounded-lg border border-slate-200 bg-sky-50/50 px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-purple-400 hover:text-purple-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-purple-500 dark:hover:text-purple-300"
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Desktop Sidebar Advertisement */}
          <aside className="hidden w-80 shrink-0 lg:block">
            <div className="sticky top-24">
              <AdUnit placement="sidebarDesktop" className="my-0" />
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
