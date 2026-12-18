import { ArrowRight, BookOpen, Search, Settings2, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AdUnit } from '../components/ads/AdUnit';
import { ArticleCard } from '../components/blog/ArticleCard';
import { BlogSidebar } from '../components/blog/BlogSidebar';
import { SeoHead } from '../components/seo/SeoHead';
import { siteConfig } from '../config/siteConfig';
import { fetchPublishedArticles } from '../services/blogService';
import {
  BLOG_CATEGORIES,
  BlogArticle,
  getBlogCategoryBySlug,
} from '../types/blog';

export function BlogHomePage() {
  const { categorySlug } = useParams<{ categorySlug?: string }>();
  const navigate = useNavigate();

  const [articles, setArticles] = useState<BlogArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const activeCategory = categorySlug ? getBlogCategoryBySlug(categorySlug) : undefined;
  const unknownCategory = Boolean(categorySlug && !activeCategory);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchPublishedArticles(50)
      .then((res) => {
        if (active) setArticles(res.articles);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return articles.filter((art) => {
      const matchesCat = !activeCategory || art.categorySlug === activeCategory.slug;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        art.title.toLowerCase().includes(q) ||
        art.excerpt.toLowerCase().includes(q) ||
        art.category.toLowerCase().includes(q) ||
        art.authorName.toLowerCase().includes(q) ||
        art.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [articles, activeCategory, searchQuery]);

  const showFeatured = !activeCategory && !searchQuery.trim() && filteredArticles.length > 0;
  const featuredArticle = showFeatured ? filteredArticles[0] : null;
  const gridArticles = showFeatured ? filteredArticles.slice(1) : filteredArticles;

  const pageTitle = activeCategory
    ? `${activeCategory.name} Articles – ToolifyPro Blog`
    : 'ToolifyPro Blog – AI Tools, Tech, Online Earning & Dev Guides';
  const pageDescription = activeCategory
    ? activeCategory.description
    : 'Practical guides on AI tools, browser technology, online earning, software tutorials, and web development from the ToolifyPro editorial team.';
  const canonicalPath = activeCategory ? `/blog/category/${activeCategory.slug}` : '/blog';

  const handleCategorySelect = (slug: string) => {
    if (!slug) {
      navigate('/blog');
    } else {
      navigate(`/blog/category/${slug}`);
    }
  };

  return (
    <>
      <SeoHead
        title={pageTitle}
        description={pageDescription}
        canonicalPath={canonicalPath}
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'Blog',
          name: activeCategory ? `${activeCategory.name} – ToolifyPro Blog` : 'ToolifyPro Blog',
          description: pageDescription,
          url: `${siteConfig.brand.domain}${canonicalPath}`,
          publisher: {
            '@type': 'Organization',
            name: siteConfig.brand.name,
            url: siteConfig.brand.domain,
          },
          blogPost: filteredArticles.slice(0, 10).map((a) => ({
            '@type': 'BlogPosting',
            headline: a.title,
            description: a.excerpt,
            datePublished: a.publishedDate || undefined,
            author: { '@type': 'Person', name: a.authorName },
            url: `${siteConfig.brand.domain}/blog/${a.slug}`,
          })),
        }}
      />

      {/* Blog Hero Header */}
      <section className="border-b border-slate-200/80 bg-gradient-to-b from-sky-50 via-white to-white py-12 sm:py-16 dark:border-slate-800 dark:from-slate-900 dark:via-slate-950 dark:to-slate-950">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <nav aria-label="Breadcrumb" className="mb-3 text-xs text-slate-500 dark:text-slate-400">
                <Link to="/" className="hover:text-purple-700 dark:hover:text-purple-300">
                  Home
                </Link>
                <span className="mx-2" aria-hidden="true">/</span>
                {activeCategory ? (
                  <>
                    <Link to="/blog" className="hover:text-purple-700 dark:hover:text-purple-300">
                      Blog
                    </Link>
                    <span className="mx-2" aria-hidden="true">/</span>
                    <span className="text-slate-700 dark:text-slate-200">{activeCategory.name}</span>
                  </>
                ) : (
                  <span className="text-slate-700 dark:text-slate-200">Blog</span>
                )}
              </nav>

              <p className="text-xs font-semibold tracking-wider text-purple-700 uppercase dark:text-purple-400">
                Editorial Guides &amp; Tutorials
              </p>
              <h1 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
                {activeCategory ? activeCategory.name : 'ToolifyPro Blog'}
              </h1>
              <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                {pageDescription}
              </p>
            </div>

            <Link
              to="/admin"
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-purple-400 hover:text-purple-700 lg:self-auto dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-purple-500 dark:hover:text-purple-300"
            >
              <Settings2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Manage Blog</span>
            </Link>
          </div>

          {/* Search & Category Tabs */}
          <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Blog categories">
              <button
                type="button"
                role="tab"
                aria-selected={!activeCategory}
                onClick={() => handleCategorySelect('')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  !activeCategory
                    ? 'bg-purple-700 text-white dark:bg-purple-600'
                    : 'bg-sky-50 text-slate-700 hover:bg-sky-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                All Articles
              </button>
              {BLOG_CATEGORIES.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory?.slug === cat.slug}
                  onClick={() => handleCategorySelect(cat.slug)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    activeCategory?.slug === cat.slug
                      ? 'bg-purple-700 text-white dark:bg-purple-600'
                      : 'bg-sky-50 text-slate-700 hover:bg-sky-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-80">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles, topics, tags..."
                aria-label="Search blog articles"
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-purple-600 focus:ring-2 focus:ring-purple-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-purple-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear article search"
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content + Sidebar */}
      <section className="py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-10 lg:flex-row lg:items-start">
            <div className="min-w-0 flex-1 space-y-8">
              {unknownCategory ? (
                <div className="rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
                  <BookOpen className="mx-auto h-9 w-9 text-slate-400" aria-hidden="true" />
                  <h2 className="font-display mt-3 text-lg font-bold text-slate-900 dark:text-white">
                    Category not found
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                    We couldn&apos;t find that blog category. Browse all articles instead.
                  </p>
                  <Link
                    to="/blog"
                    className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-purple-700 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-800"
                  >
                    <span>Back to Blog</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              ) : loading ? (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {[0, 1, 2, 3].map((idx) => (
                    <div
                      key={idx}
                      className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="aspect-[16/9] animate-pulse bg-slate-100 dark:bg-slate-800" />
                      <div className="space-y-3 p-5">
                        <div className="h-3 w-1/3 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                        <div className="h-5 w-4/5 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                        <div className="h-4 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredArticles.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
                  <BookOpen className="mx-auto h-9 w-9 text-slate-400" aria-hidden="true" />
                  <h2 className="font-display mt-3 text-lg font-bold text-slate-900 dark:text-white">
                    No matching articles found
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                    {searchQuery
                      ? `No articles matched "${searchQuery}". Try clearing your search or choosing another category.`
                      : 'No articles are published in this category yet.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      handleCategorySelect('');
                    }}
                    className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-purple-700 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-800"
                  >
                    View all articles
                  </button>
                </div>
              ) : (
                <>
                  {/* Result Count */}
                  {(searchQuery.trim() || activeCategory) && (
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600 dark:text-slate-400">
                      <p>
                        Showing{' '}
                        <span className="tabular-nums font-semibold text-slate-900 dark:text-white">
                          {filteredArticles.length}
                        </span>{' '}
                        {filteredArticles.length === 1 ? 'article' : 'articles'}
                        {activeCategory ? ` in ${activeCategory.name}` : ''}
                        {searchQuery.trim() ? ` matching "${searchQuery.trim()}"` : ''}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          handleCategorySelect('');
                        }}
                        className="font-semibold text-purple-700 hover:underline dark:text-purple-400"
                      >
                        Reset filters
                      </button>
                    </div>
                  )}

                  {/* Featured Latest Article */}
                  {featuredArticle && (
                    <div>
                      <ArticleCard article={featuredArticle} featured />
                    </div>
                  )}

                  {/* Mid-Feed Advertisement */}
                  <AdUnit placement="inContent" />

                  {/* Article Grid */}
                  {gridArticles.length > 0 && (
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                      {gridArticles.map((article) => (
                        <ArticleCard key={article.slug} article={article} />
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>

            <BlogSidebar
              recentArticles={articles}
              activeCategorySlug={activeCategory?.slug}
              onSelectCategory={handleCategorySelect}
            />
          </div>
        </div>
      </section>
    </>
  );
}
