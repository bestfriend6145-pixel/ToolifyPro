import { Link } from 'react-router-dom';
import { siteConfig } from '../../config/siteConfig';
import { TOOL_CATEGORIES, TOOLS_LIST } from '../../data/toolsRegistry';

export function Footer() {
  const popularTools = TOOLS_LIST.filter((t) => t.isPopular).slice(0, 6);

  return (
    <footer className="border-t border-slate-200 bg-sky-50/40 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5">
              <svg
                width="26"
                height="26"
                viewBox="0 0 28 28"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <rect width="28" height="28" rx="7" fill="#6D28D9" />
                <path
                  d="M8 9.5H20M14 9.5V19.5"
                  stroke="#FFFFFF"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <circle cx="19.5" cy="18" r="2.2" fill="#7DD3FC" />
              </svg>
              <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                Toolify<span className="text-purple-700 dark:text-purple-400">Pro</span>
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Free, fast, secure and easy-to-use browser utilities for text editing, image
              optimization, PDF management, calculations, and code formatting.
            </p>
            <p className="mt-4 text-xs text-slate-500 dark:text-slate-500">
              100% browser-based processing · No registration required
            </p>
          </div>

          {/* Categories */}
          <div>
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Categories
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm">
              {TOOL_CATEGORIES.map((category) => (
                <li key={category.id}>
                  <Link
                    to={`/category/${category.id}`}
                    className="text-slate-600 transition-colors hover:text-purple-700 dark:text-slate-400 dark:hover:text-purple-300"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Popular Tools */}
          <div>
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Popular Tools
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm">
              {popularTools.map((tool) => (
                <li key={tool.slug}>
                  <Link
                    to={`/tools/${tool.slug}`}
                    className="text-slate-600 transition-colors hover:text-purple-700 dark:text-slate-400 dark:hover:text-purple-300"
                  >
                    {tool.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company & Legal */}
          <div>
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Company &amp; Legal
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <Link
                  to="/blog"
                  className="text-slate-600 transition-colors hover:text-purple-700 dark:text-slate-400 dark:hover:text-purple-300"
                >
                  Blog
                </Link>
              </li>
              <li>
                <Link
                  to="/admin"
                  className="text-slate-600 transition-colors hover:text-purple-700 dark:text-slate-400 dark:hover:text-purple-300"
                >
                  Blog Admin
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className="text-slate-600 transition-colors hover:text-purple-700 dark:text-slate-400 dark:hover:text-purple-300"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="text-slate-600 transition-colors hover:text-purple-700 dark:text-slate-400 dark:hover:text-purple-300"
                >
                  Contact Us
                </Link>
              </li>
              <li>
                <Link
                  to="/privacy-policy"
                  className="text-slate-600 transition-colors hover:text-purple-700 dark:text-slate-400 dark:hover:text-purple-300"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  to="/terms"
                  className="text-slate-600 transition-colors hover:text-purple-700 dark:text-slate-400 dark:hover:text-purple-300"
                >
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link
                  to="/disclaimer"
                  className="text-slate-600 transition-colors hover:text-purple-700 dark:text-slate-400 dark:hover:text-purple-300"
                >
                  Disclaimer
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row dark:border-slate-800 dark:text-slate-400">
          <p>
            © {siteConfig.brand.copyrightYear} {siteConfig.brand.fullTitle}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/tools" className="hover:text-purple-700 dark:hover:text-purple-300">
              All {TOOLS_LIST.length} Tools
            </Link>
            <span aria-hidden="true">·</span>
            <Link to="/blog" className="hover:text-purple-700 dark:hover:text-purple-300">
              Blog
            </Link>
            <span aria-hidden="true">·</span>
            <a href="/sitemap.xml" className="hover:text-purple-700 dark:hover:text-purple-300">
              Sitemap
            </a>
            <span aria-hidden="true">·</span>
            <a
              href={`mailto:${siteConfig.brand.supportEmail}`}
              className="hover:text-purple-700 dark:hover:text-purple-300"
            >
              {siteConfig.brand.supportEmail}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
