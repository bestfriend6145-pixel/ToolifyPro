import { ArrowRight, ChevronDown, Search, ShieldCheck, Sparkles, X, Zap } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AdUnit } from '../components/ads/AdUnit';
import { ArticleCard } from '../components/blog/ArticleCard';
import { ToolCard } from '../components/common/ToolCard';
import { ToolIcon } from '../components/common/ToolIcon';
import { SeoHead } from '../components/seo/SeoHead';
import {
  CategoryId,
  getToolsByCategory,
  TOOL_CATEGORIES,
  TOOLS_LIST,
} from '../data/toolsRegistry';
import { fetchPublishedArticles } from '../services/blogService';
import { BlogArticle } from '../types/blog';

const HOMEPAGE_FAQS = [
  {
    question: 'Are all tools on ToolifyPro completely free to use?',
    answer:
      'Yes. Every text, image, PDF, calculator, and developer utility on ToolifyPro is free to use with no account registration, paywalls, or daily usage limits.',
  },
  {
    question: 'Are my uploaded images and PDF documents kept private?',
    answer:
      'Yes. All file conversions, image compression, PDF merging, splitting, and text transformations run directly inside your web browser. Your files never leave your device.',
  },
  {
    question: 'Do I need to install software or browser extensions?',
    answer:
      'No installation is required. ToolifyPro works across modern desktop, tablet, and mobile browsers including Chrome, Safari, Edge, and Firefox.',
  },
  {
    question: 'Can I use ToolifyPro on my phone or tablet?',
    answer:
      'Yes. Every tool interface is responsive and tested for touchscreens so you can convert images, calculate percentages, or generate QR codes cleanly on mobile.',
  },
  {
    question: 'How can I suggest a new tool or report a bug?',
    answer:
      'Visit our Contact Us page anytime to send a message with tool requests, feedback, or bug reports.',
  },
];

export function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | CategoryId>('all');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [latestArticles, setLatestArticles] = useState<BlogArticle[]>([]);

  useEffect(() => {
    let active = true;
    fetchPublishedArticles(3).then((res) => {
      if (active) setLatestArticles(res.articles);
    });
    return () => {
      active = false;
    };
  }, []);

  const popularTools = useMemo(() => TOOLS_LIST.filter((t) => t.isPopular), []);
  const recentTools = useMemo(() => TOOLS_LIST.filter((t) => t.isRecent), []);

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TOOLS_LIST.filter((tool) => {
      const matchesCategory = activeCategory === 'all' || tool.categoryId === activeCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        tool.title.toLowerCase().includes(q) ||
        tool.shortDescription.toLowerCase().includes(q) ||
        tool.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, activeCategory]);

  const isFiltering = searchQuery.trim().length > 0 || activeCategory !== 'all';

  return (
    <>
      <SeoHead
        title="ToolifyPro – Free Online Tools for Text, Image, PDF & Dev"
        description="Free, fast, secure and easy-to-use tools for everyday tasks. Compress images, merge PDFs, format JSON, calculate BMI, and generate QR codes in your browser."
        canonicalPath="/"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: HOMEPAGE_FAQS.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.answer,
            },
          })),
        }}
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-sky-50 via-white to-white py-14 sm:py-20 dark:border-slate-800 dark:from-slate-900 dark:via-slate-950 dark:to-slate-950">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold tracking-wider text-purple-700 uppercase dark:text-purple-400">
              {TOOLS_LIST.length} Browser-Based Utilities · Zero Registration
            </p>
            <h1 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
              All Your Online Tools in One Place
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              Free, fast, secure and easy-to-use tools for everyday tasks.
            </p>

            {/* Instant Search Bar */}
            <div className="mx-auto mt-8 max-w-2xl">
              <div className="relative flex items-center">
                <Search
                  className="pointer-events-none absolute left-4 h-5 w-5 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tools (e.g., Compress Image, Merge PDF, JSON, QR Code)..."
                  aria-label="Search online tools"
                  className="h-13 w-full rounded-xl border border-slate-200 bg-white pr-12 pl-12 text-base text-slate-900 shadow-xs transition-colors placeholder:text-slate-400 focus:border-purple-600 focus:ring-2 focus:ring-purple-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-purple-400"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-3 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Interactive Category Filter Tabs */}
              <div
                role="tablist"
                aria-label="Filter tools by category"
                className="mt-4 flex flex-wrap items-center justify-center gap-1.5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === 'all'}
                  onClick={() => setActiveCategory('all')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    activeCategory === 'all'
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
                    role="tab"
                    aria-selected={activeCategory === cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                      activeCategory === cat.id
                        ? 'bg-purple-700 text-white dark:bg-purple-600'
                        : 'bg-sky-50 text-slate-700 hover:bg-sky-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {cat.shortName}
                  </button>
                ))}
              </div>
            </div>

            {/* Trust Highlights */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                Client-side privacy
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5">
                <Zap className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                Instant results
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                No account needed
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Live Search / Filtered Results Section when active */}
      {isFiltering && (
        <section className="border-b border-slate-200 bg-sky-50/40 py-10 dark:border-slate-800 dark:bg-slate-900/40">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  Search Results{' '}
                  <span className="tabular-nums text-purple-700 dark:text-purple-400">
                    ({filteredTools.length})
                  </span>
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {searchQuery
                    ? `Matching tools for "${searchQuery}"`
                    : 'Filtered by selected category'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('all');
                }}
                className="text-sm font-semibold text-purple-700 hover:underline dark:text-purple-400"
              >
                Reset filter
              </button>
            </div>

            {filteredTools.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredTools.map((tool) => (
                  <ToolCard key={tool.slug} tool={tool} />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
                <p className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  No matching tools found
                </p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  Try another keyword like &ldquo;PDF&rdquo;, &ldquo;Image&rdquo;,
                  &ldquo;JSON&rdquo;, or &ldquo;Calculator&rdquo;.
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Popular Tools Section */}
      <section className="py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                Popular Tools
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                Everyday utilities relied on most for text, files, math, and code.
              </p>
            </div>
            <Link
              to="/tools"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-purple-700 hover:text-purple-800 dark:text-purple-400 dark:hover:text-purple-300"
            >
              <span>View all {TOOLS_LIST.length} tools</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {popularTools.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
        </div>
      </section>

      {/* Homepage Advertisement */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <AdUnit placement="homepageMiddle" />
      </div>

      {/* Categories Section */}
      <section className="border-y border-slate-200/80 bg-sky-50/50 py-14 sm:py-16 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 max-w-2xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Browse by Category
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Organized collections built for writers, designers, students, and developers.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TOOL_CATEGORIES.map((category) => {
              const count = getToolsByCategory(category.id).length;
              return (
                <Link
                  key={category.id}
                  to={`/category/${category.id}`}
                  className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-all duration-150 hover:-translate-y-0.5 hover:border-purple-400 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-purple-500"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-purple-700 transition-colors group-hover:bg-purple-700 group-hover:text-white dark:bg-purple-950/60 dark:text-purple-300 dark:group-hover:bg-purple-600">
                        <ToolIcon name={category.iconName} className="h-5 w-5" />
                      </div>
                      <span className="tabular-nums text-xs font-medium text-slate-500 dark:text-slate-400">
                        {count} tools
                      </span>
                    </div>

                    <h3 className="font-display mt-4 text-lg font-semibold text-slate-900 group-hover:text-purple-700 dark:text-white dark:group-hover:text-purple-300">
                      {category.name}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {category.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center gap-1.5 text-xs font-semibold text-purple-700 dark:text-purple-400">
                    <span>Explore {category.shortName}</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recently Added Tools Section */}
      <section className="py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                Recently Added Tools
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                Newly released utilities ready to run right in your browser.
              </p>
            </div>
            <Link
              to="/tools"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-purple-700 hover:text-purple-800 dark:text-purple-400 dark:hover:text-purple-300"
            >
              <span>Browse full catalog</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recentTools.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
        </div>
      </section>

      {/* Advertisement Between Content Sections */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <AdUnit placement="inContent" />
      </div>

      {/* Latest Articles Section */}
      {latestArticles.length > 0 && (
        <section className="border-y border-slate-200/80 bg-sky-50/40 py-14 sm:py-16 dark:border-slate-800 dark:bg-slate-900/40">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold tracking-wider text-purple-700 uppercase dark:text-purple-400">
                  From the Blog
                </p>
                <h2 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                  Latest Articles
                </h2>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                  Practical guides on AI tools, privacy, online earning, tutorials, and web development.
                </p>
              </div>
              <Link
                to="/blog"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-purple-700 hover:text-purple-800 dark:text-purple-400 dark:hover:text-purple-300"
              >
                <span>View all articles</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {latestArticles.map((article) => (
                <ArticleCard key={article.slug} article={article} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Frequently Asked Questions */}
      <section className="py-14 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Frequently Asked Questions
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Answers about privacy, browser compatibility, and how ToolifyPro works.
            </p>
          </div>

          <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
            {HOMEPAGE_FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={faq.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left transition-colors hover:bg-sky-50/40 dark:hover:bg-slate-800/50"
                  >
                    <span className="font-display text-sm font-semibold text-slate-900 sm:text-base dark:text-slate-100">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-150 ${
                        isOpen ? 'rotate-180 text-purple-700 dark:text-purple-400' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
