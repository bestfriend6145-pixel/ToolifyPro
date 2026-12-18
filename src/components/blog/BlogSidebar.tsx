import { Link } from 'react-router-dom';
import { TOOLS_LIST } from '../../data/toolsRegistry';
import { BLOG_CATEGORIES, BlogArticle, formatDisplayDate } from '../../types/blog';
import { AdUnit } from '../ads/AdUnit';

interface BlogSidebarProps {
  recentArticles: BlogArticle[];
  activeCategorySlug?: string;
  currentSlug?: string;
  onSelectCategory?: (slug: string) => void;
}

export function BlogSidebar({
  recentArticles,
  activeCategorySlug,
  currentSlug,
  onSelectCategory,
}: BlogSidebarProps) {
  const popularTools = TOOLS_LIST.filter((t) => t.isPopular).slice(0, 5);
  const filteredRecent = recentArticles
    .filter((a) => a.slug !== currentSlug)
    .slice(0, 4);

  return (
    <aside className="w-full space-y-6 lg:w-80 lg:shrink-0">
      <div className="space-y-6 lg:sticky lg:top-24">
        {/* Blog Sidebar Advertisement */}
        <AdUnit placement="blogSidebar" className="my-0" />

        {/* Blog Categories */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Blog Categories
          </h2>
          <ul className="mt-3 space-y-1.5 text-sm">
            {BLOG_CATEGORIES.map((cat) => {
              const isActive = activeCategorySlug === cat.slug;
              if (onSelectCategory) {
                return (
                  <li key={cat.slug}>
                    <button
                      type="button"
                      onClick={() => onSelectCategory(cat.slug)}
                      className={`w-full rounded-lg px-3 py-2 text-left transition-colors ${
                        isActive
                          ? 'bg-purple-50 font-semibold text-purple-700 dark:bg-purple-950/60 dark:text-purple-300'
                          : 'text-slate-600 hover:bg-sky-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
                      }`}
                    >
                      {cat.name}
                    </button>
                  </li>
                );
              }
              return (
                <li key={cat.slug}>
                  <Link
                    to={`/blog/category/${cat.slug}`}
                    className={`block rounded-lg px-3 py-2 transition-colors ${
                      isActive
                        ? 'bg-purple-50 font-semibold text-purple-700 dark:bg-purple-950/60 dark:text-purple-300'
                        : 'text-slate-600 hover:bg-sky-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
                    }`}
                  >
                    {cat.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Recent Articles */}
        {filteredRecent.length > 0 && (
          <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Recent Articles
            </h2>
            <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
              {filteredRecent.map((art) => (
                <li key={art.slug} className="py-3 first:pt-0 last:pb-0">
                  <Link
                    to={`/blog/${art.slug}`}
                    className="group block focus-visible:outline-2 focus-visible:outline-purple-600"
                  >
                    <p className="font-display text-sm leading-snug font-semibold text-slate-900 group-hover:text-purple-700 dark:text-slate-100 dark:group-hover:text-purple-300">
                      {art.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {art.category} · {formatDisplayDate(art.publishedDate)}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Popular Free Tools */}
        <section className="rounded-xl border border-slate-200 bg-sky-50/40 p-5 dark:border-slate-800 dark:bg-slate-900/60">
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Popular Free Tools
          </h2>
          <ul className="mt-3 space-y-1.5 text-sm">
            {popularTools.map((tool) => (
              <li key={tool.slug}>
                <Link
                  to={`/tools/${tool.slug}`}
                  className="block rounded-lg px-2.5 py-1.5 text-slate-700 transition-colors hover:bg-white hover:text-purple-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-purple-300"
                >
                  {tool.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </aside>
  );
}
