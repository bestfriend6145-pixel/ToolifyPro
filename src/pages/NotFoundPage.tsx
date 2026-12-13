import { Link } from 'react-router-dom';
import { SeoHead } from '../components/seo/SeoHead';

export function NotFoundPage() {
  return (
    <>
      <SeoHead
        title="Page Not Found"
        description="The requested page could not be found on ToolifyPro."
      />
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <p className="tabular-nums font-mono text-sm font-semibold text-purple-700 dark:text-purple-400">
          404
        </p>
        <h1 className="font-display mt-2 text-3xl font-bold text-slate-900 dark:text-white">
          Page Not Found
        </h1>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
          The page you are looking for might have been moved or does not exist.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="rounded-lg bg-purple-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-purple-800 dark:bg-purple-600"
          >
            Go to Homepage
          </Link>
          <Link
            to="/tools"
            className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:border-purple-400 dark:border-slate-700 dark:text-slate-200"
          >
            Browse All Tools
          </Link>
        </div>
      </div>
    </>
  );
}
