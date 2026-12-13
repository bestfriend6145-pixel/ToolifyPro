import { ChevronRight } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { AdUnit } from '../components/ads/AdUnit';
import { ToolCard } from '../components/common/ToolCard';
import { ToolIcon } from '../components/common/ToolIcon';
import { SeoHead } from '../components/seo/SeoHead';
import { siteConfig } from '../config/siteConfig';
import {
  getCategoryById,
  getToolBySlug,
  getToolsByCategory,
} from '../data/toolsRegistry';
import { TOOL_COMPONENT_MAP } from '../tools/toolComponents';

export function ToolPage() {
  const { slug } = useParams<{ slug: string }>();
  const tool = slug ? getToolBySlug(slug) : undefined;
  const ToolComponent = slug ? TOOL_COMPONENT_MAP[slug] : undefined;

  if (!tool || !ToolComponent) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <SeoHead
          title="Tool Not Found"
          description="The requested tool could not be found on ToolifyPro."
        />
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Tool Not Found
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          This utility URL does not exist. Explore all available tools below.
        </p>
        <Link
          to="/tools"
          className="mt-6 inline-flex rounded-lg bg-purple-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-purple-800"
        >
          Browse All Tools
        </Link>
      </div>
    );
  }

  const category = getCategoryById(tool.categoryId);
  const relatedTools = getToolsByCategory(tool.categoryId).filter(
    (t) => t.slug !== tool.slug
  );

  return (
    <>
      <SeoHead
        title={`${tool.title} – Free Online Tool`}
        description={tool.longDescription}
        canonicalPath={`/tools/${tool.slug}`}
        structuredData={[
          {
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: tool.title,
            applicationCategory: 'UtilitiesApplication',
            operatingSystem: 'All',
            description: tool.longDescription,
            url: `${siteConfig.brand.domain}/tools/${tool.slug}`,
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
            },
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'Home',
                item: siteConfig.brand.domain,
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: category?.name || 'Tools',
                item: `${siteConfig.brand.domain}/category/${tool.categoryId}`,
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: tool.title,
                item: `${siteConfig.brand.domain}/tools/${tool.slug}`,
              },
            ],
          },
        ]}
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Breadcrumbs */}
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400"
        >
          <Link to="/" className="hover:text-purple-700 dark:hover:text-purple-300">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          {category && (
            <>
              <Link
                to={`/category/${category.id}`}
                className="hover:text-purple-700 dark:hover:text-purple-300"
              >
                {category.name}
              </Link>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </>
          )}
          <span className="font-medium text-slate-900 dark:text-slate-100">{tool.title}</span>
        </nav>

        <div className="flex flex-col gap-8 lg:flex-row">
          {/* Primary Tool Workspace */}
          <div className="min-w-0 flex-1">
            <div className="mb-6 flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-purple-700 dark:bg-sky-950/60 dark:text-purple-300">
                <ToolIcon name={tool.iconName} className="h-6 w-6" />
              </div>
              <div>
                {category && (
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {category.name} · 100% Browser-Based
                  </p>
                )}
                <h1 className="font-display mt-0.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                  {tool.title}
                </h1>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
                  {tool.longDescription}
                </p>
              </div>
            </div>

            {/* Interactive Tool Surface */}
            <section
              aria-label={`${tool.title} Workspace`}
              className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900/70"
            >
              <ToolComponent />
            </section>

            {/* Ad Placement Between Tool Workspace & Documentation */}
            <AdUnit placement="inContent" className="my-8" />

            {/* How to Use & Tool FAQs */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <section className="rounded-xl border border-slate-200 bg-sky-50/30 p-6 dark:border-slate-800 dark:bg-slate-900/50">
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  How to Use {tool.title}
                </h2>
                <ol className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">
                  {tool.howToSteps.map((step, idx) => (
                    <li key={step} className="flex items-start gap-3">
                      <span className="tabular-nums flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-purple-100 text-xs font-bold text-purple-800 dark:bg-purple-950 dark:text-purple-300">
                        {idx + 1}
                      </span>
                      <span className="leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>
              </section>

              <section className="rounded-xl border border-slate-200 bg-sky-50/30 p-6 dark:border-slate-800 dark:bg-slate-900/50">
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Frequently Asked Questions
                </h2>
                <dl className="mt-4 space-y-4 text-sm">
                  {tool.faqs.map((faq) => (
                    <div key={faq.question}>
                      <dt className="font-semibold text-slate-900 dark:text-slate-100">
                        {faq.question}
                      </dt>
                      <dd className="mt-1 leading-relaxed text-slate-600 dark:text-slate-400">
                        {faq.answer}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            </div>

            {/* Related Tools */}
            {relatedTools.length > 0 && (
              <section className="mt-10 border-t border-slate-200 pt-8 dark:border-slate-800">
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  Related {category?.name}
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {relatedTools.map((rel) => (
                    <ToolCard key={rel.slug} tool={rel} showCategory={false} />
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Desktop Right Sidebar (Advertisement + Category Navigation) */}
          <aside className="hidden w-80 shrink-0 lg:block">
            <div className="sticky top-24 space-y-6">
              <AdUnit placement="sidebarDesktop" className="my-0" />

              {relatedTools.length > 0 && (
                <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                    More in {category?.shortName}
                  </h2>
                  <ul className="mt-3 space-y-2 text-sm">
                    {relatedTools.map((rel) => (
                      <li key={rel.slug}>
                        <Link
                          to={`/tools/${rel.slug}`}
                          className="block rounded-lg px-2.5 py-1.5 text-slate-600 transition-colors hover:bg-sky-50 hover:text-purple-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-purple-300"
                        >
                          {rel.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
