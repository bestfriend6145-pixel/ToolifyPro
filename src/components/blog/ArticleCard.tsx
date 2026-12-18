import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BlogArticle, formatDisplayDate } from '../../types/blog';

interface ArticleCardProps {
  article: BlogArticle;
  featured?: boolean;
}

export function ArticleCard({ article, featured = false }: ArticleCardProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <Link
      to={`/blog/${article.slug}`}
      className={`group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-all duration-150 hover:-translate-y-0.5 hover:border-purple-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-purple-500/70 ${
        featured ? 'md:grid md:grid-cols-2' : ''
      }`}
    >
      <div
        className={`relative aspect-[16/9] w-full overflow-hidden bg-gradient-to-br from-sky-100 via-sky-50 to-purple-100 dark:from-slate-800 dark:via-slate-900 dark:to-purple-950/50 ${
          featured ? 'md:aspect-auto md:h-full' : ''
        }`}
      >
        {!imgError && article.featuredImage ? (
          <img
            src={article.featuredImage}
            alt={article.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center p-6 text-center">
            <span className="font-display text-sm font-semibold text-purple-700/80 dark:text-purple-300/80">
              {article.category}
            </span>
          </div>
        )}
      </div>

      <div className={`flex flex-1 flex-col justify-between ${featured ? 'p-6 sm:p-8' : 'p-5'}`}>
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-purple-700 dark:text-purple-400">
              {article.category}
            </span>
            <span aria-hidden="true">·</span>
            <span>{formatDisplayDate(article.publishedDate)}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{article.readTimeMinutes} min read</span>
          </div>

          <h3
            className={`font-display mt-2.5 font-bold tracking-tight text-slate-900 transition-colors group-hover:text-purple-700 dark:text-white dark:group-hover:text-purple-300 ${
              featured ? 'text-2xl sm:text-3xl' : 'text-lg leading-snug'
            }`}
          >
            {article.title}
          </h3>

          <p
            className={`mt-2 leading-relaxed text-slate-600 dark:text-slate-400 ${
              featured ? 'text-base line-clamp-3' : 'text-sm line-clamp-2'
            }`}
          >
            {article.excerpt}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-3.5 text-xs dark:border-slate-800">
          <span className="truncate font-medium text-slate-700 dark:text-slate-300">
            By {article.authorName}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-purple-700 dark:text-purple-400">
            <span>Read article</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </div>
      </div>
    </Link>
  );
}
