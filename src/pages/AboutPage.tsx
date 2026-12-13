import { Cpu, Lock, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../components/seo/SeoHead';
import { TOOLS_LIST } from '../data/toolsRegistry';

export function AboutPage() {
  return (
    <>
      <SeoHead
        title="About Us"
        description="Learn about ToolifyPro, our privacy-first browser architecture, and our mission to deliver fast, free everyday online utilities."
        canonicalPath="/about"
      />

      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          About ToolifyPro
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-slate-600 dark:text-slate-300">
          ToolifyPro is an independent collection of {TOOLS_LIST.length} fast, reliable online
          utilities built to solve everyday digital tasks without sign-ups, bloated software, or
          privacy trade-offs.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-sky-50/40 p-6 dark:border-slate-800 dark:bg-slate-900">
            <Lock className="h-6 w-6 text-purple-700 dark:text-purple-400" aria-hidden="true" />
            <h2 className="font-display mt-4 text-base font-semibold text-slate-900 dark:text-white">
              Privacy by Architecture
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Text edits, image compression, PDF merging, and code formatting happen locally in
              your browser memory—never uploaded to third-party servers.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-sky-50/40 p-6 dark:border-slate-800 dark:bg-slate-900">
            <Zap className="h-6 w-6 text-sky-600 dark:text-sky-400" aria-hidden="true" />
            <h2 className="font-display mt-4 text-base font-semibold text-slate-900 dark:text-white">
              Instant Execution
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              No queues, email gates, or waiting screens. Every tool loads cleanly and outputs
              accurate results immediately on desktop and mobile.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-sky-50/40 p-6 dark:border-slate-800 dark:bg-slate-900">
            <Cpu className="h-6 w-6 text-purple-700 dark:text-purple-400" aria-hidden="true" />
            <h2 className="font-display mt-4 text-base font-semibold text-slate-900 dark:text-white">
              Built for Real Work
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              From developers validating JSON payloads to students merging PDF assignments, every
              tool is engineered for practical accuracy.
            </p>
          </div>
        </div>

        <div className="mt-10 rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Why We Built ToolifyPro
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Too many online utility websites bury simple tools behind misleading download buttons,
            mandatory accounts, or slow server round-trips. ToolifyPro brings together clean,
            honest tools in a unified workspace with clear typography, keyboard-friendly controls,
            and dark mode support.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/tools"
              className="rounded-lg bg-purple-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-purple-800 dark:bg-purple-600 dark:hover:bg-purple-500"
            >
              Explore All Tools
            </Link>
            <Link
              to="/contact"
              className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:border-purple-400 hover:text-purple-700 dark:border-slate-700 dark:text-slate-200 dark:hover:border-purple-500"
            >
              Contact Our Team
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
