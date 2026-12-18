import { ArrowLeft, Calendar, Clock, User } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AdUnit } from '../components/ads/AdUnit';
import { ArticleCard } from '../components/blog/ArticleCard';
import { ArticleContentRenderer } from '../components/blog/ArticleContentRenderer';
import { BlogSidebar } from '../components/blog/BlogSidebar';
import { CopyButton } from '../components/common/CopyButton';
import { SeoHead } from '../components/seo/SeoHead';
import { siteConfig } from '../config/siteConfig';
import { useAdSettings } from '../context/AdSettingsContext';
import {
  fetchPublishedArticleBySlug,
  fetchPublishedArticles,
} from '../services/blogService';
import { BlogArticle, formatDisplayDate } from '../types/blog';

export function BlogArticlePage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const { settings } = useAdSettings();

  const [article, setArticle] = useState<BlogArticle | null>(null);
  const [recentArticles, setRecentArticles] = useState<BlogArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setImgError(false);

    Promise.all([fetchPublishedArticleBySlug(slug), fetchPublishedArticles(12)])
      .then(([found, listRes]) => {
        if (!active) return;
        setArticle(found);
        setRecentArticles(listRes.articles);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  const relatedArticles = useMemo(() => {
    if (!article) return [];
    const others = recentArticles.filter((a) => a.slug !== article.slug);
    const sameCategory = others.filter((a) => a.categorySlug === article.categorySlug);
    const differentCategory = others.filter((a) => a.categorySlug !== article.categorySlug);
    return [...sameCategory, ...differentCategory].slice(0, 3);
  }, [article, recentArticles]);

  const shareUrl = useMemo(() => {
    const origin =
      typeof window !== 'undefined' ? window.location.origin : siteConfig.brand.domain;
    return `${origin}/blog/${slug}`;
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-10 lg:flex-row">
          <div className="min-w-0 flex-1 space-y-5">
            <div className="h-4 w-48 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
            <div className="h-10 w-4/5 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
            <div className="aspect-[16/9] w-full animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
            <div className="space-y-3 pt-4">
              <div className="h-4 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
              <div className="h-4 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
              <div className="h-4 w-3/4 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
            </div>
          </div>
          <div className="w-full lg:w-80 lg:shrink-0">
            <div className="h-64 w-full animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
          </div>
        </div>
      </div>
    );
  }

  if (!article) {
    return (
      <>
        <SeoHead
          title="Article Not Found – ToolifyPro Blog"
          description="The requested article could not be found or is no longer published."
          canonicalPath={`/blog/${slug}`}
        />
        <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-wider text-purple-700 uppercase dark:text-purple-400">
            404 · Not Found
          </p>
          <h1 className="font-display mt-3 text-3xl font-extrabold text-slate-900 dark:text-white">
            Article not found
          </h1>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
            This article may have been moved, renamed, or saved as a draft.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 rounded-lg bg-purple-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-purple-800"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Browse All Articles</span>
            </Link>
            <Link
              to="/tools"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:border-purple-400 hover:text-purple-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              Explore Free Tools
            </Link>
          </div>
        </div>
      </>
    );
  }

  const absoluteImageUrl = article.featuredImage.startsWith('http')
    ? article.featuredImage
    : `${siteConfig.brand.domain}${article.featuredImage}`;

  const canonicalPath = `/blog/${article.slug}`;
  const articleStructuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: article.title,
      description: article.metaDescription || article.excerpt,
      image: [absoluteImageUrl],
      author: {
        '@type': 'Person',
        name: article.authorName,
      },
      publisher: {
        '@type': 'Organization',
        name: siteConfig.brand.name,
        url: siteConfig.brand.domain,
      },
      datePublished: article.publishedDate || undefined,
      dateModified: article.publishedDate || undefined,
      articleSection: article.category,
      keywords: article.tags.join(', '),
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': `${siteConfig.brand.domain}${canonicalPath}`,
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteConfig.brand.domain}/` },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: `${siteConfig.brand.domain}/blog` },
        {
          '@type': 'ListItem',
          position: 3,
          name: article.category,
          item: `${siteConfig.brand.domain}/blog/category/${article.categorySlug}`,
        },
        {
          '@type': 'ListItem',
          position: 4,
          name: article.title,
          item: `${siteConfig.brand.domain}${canonicalPath}`,
        },
      ],
    },
  ];

  return (
    <>
      <SeoHead
        title={article.metaTitle || `${article.title} – ToolifyPro Blog`}
        description={article.metaDescription || article.excerpt}
        canonicalPath={canonicalPath}
        ogType="article"
        ogImage={absoluteImageUrl}
        structuredData={articleStructuredData}
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-start">
          {/* Main Article Column */}
          <article className="min-w-0 flex-1">
            {/* Breadcrumb */}
            <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Link to="/" className="hover:text-purple-700 dark:hover:text-purple-300">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <Link to="/blog" className="hover:text-purple-700 dark:hover:text-purple-300">
                Blog
              </Link>
              <span aria-hidden="true">/</span>
              <Link
                to={`/blog/category/${article.categorySlug}`}
                className="hover:text-purple-700 dark:hover:text-purple-300"
              >
                {article.category}
              </Link>
            </nav>

            {/* Article Header */}
            <header>
              <Link
                to={`/blog/category/${article.categorySlug}`}
                className="text-xs font-semibold tracking-wider text-purple-700 uppercase hover:underline dark:text-purple-400"
              >
                {article.category}
              </Link>

              <h1 className="font-display mt-2.5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
                {article.title}
              </h1>

              <p className="mt-4 text-lg leading-relaxed text-slate-600 dark:text-slate-300">
                {article.excerpt}
              </p>

              {/* Author / Date / Share Bar */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-slate-200 py-3.5 dark:border-slate-800">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600 sm:text-sm dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-900 dark:text-slate-100">
                    <User className="h-4 w-4 text-purple-600 dark:text-purple-400" aria-hidden="true" />
                    {article.authorName}
                  </span>
                  <span aria-hidden="true" className="hidden sm:inline">·</span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    {formatDisplayDate(article.publishedDate)}
                  </span>
                  <span aria-hidden="true" className="hidden sm:inline">·</span>
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Clock className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    {article.readTimeMinutes} min read
                  </span>
                </div>

                <CopyButton text={shareUrl} label="Share Link" copiedLabel="Link Copied" />
              </div>
            </header>

            {/* Featured Image */}
            <figure className="mt-7 overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-br from-sky-100 via-sky-50 to-purple-100 dark:border-slate-800 dark:from-slate-800 dark:via-slate-900 dark:to-purple-950/50">
              <div className="aspect-[16/9] w-full overflow-hidden">
                {!imgError && article.featuredImage ? (
                  <img
                    src={article.featuredImage}
                    alt={article.title}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center p-8 text-center">
                    <span className="font-display text-lg font-semibold text-purple-700/80 dark:text-purple-300/80">
                      {article.category}
                    </span>
                  </div>
                )}
              </div>
            </figure>

            {/* Article Body with Automatic In-Article Ad Placement */}
            <div className="mt-8">
              <ArticleContentRenderer
                content={article.content}
                insertAdAfterParagraph={settings.inArticleAfterParagraph}
              />
            </div>

            {/* Tags */}
            {article.tags.length > 0 && (
              <div className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-200 pt-6 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
                <span className="font-semibold text-slate-900 dark:text-slate-200">Topics:</span>
                {article.tags.map((tag) => (
                  <span key={tag} className="font-medium text-purple-700 dark:text-purple-400">
                    #{tag.replace(/\s+/g, '')}
                  </span>
                ))}
              </div>
            )}

            {/* Below Article Advertisement */}
            <AdUnit placement="belowArticle" className="mt-10" />

            {/* Related Articles */}
            {relatedArticles.length > 0 && (
              <section className="mt-12 border-t border-slate-200 pt-10 dark:border-slate-800">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Related Articles
                  </h2>
                  <Link
                    to="/blog"
                    className="text-sm font-semibold text-purple-700 hover:underline dark:text-purple-400"
                  >
                    View all articles
                  </Link>
                </div>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3">
                  {relatedArticles.map((rel) => (
                    <ArticleCard key={rel.slug} article={rel} />
                  ))}
                </div>
              </section>
            )}

            {/* Back to Blog */}
            <div className="mt-10">
              <Link
                to="/blog"
                className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-purple-700 dark:text-slate-300 dark:hover:text-purple-300"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back to Blog</span>
              </Link>
            </div>
          </article>

          {/* Sidebar */}
          <BlogSidebar
            recentArticles={recentArticles}
            activeCategorySlug={article.categorySlug}
            currentSlug={article.slug}
          />
        </div>
      </div>
    </>
  );
}
