import { Link } from 'react-router-dom';
import { SeoHead } from '../components/seo/SeoHead';
import { siteConfig } from '../config/siteConfig';

export function PrivacyPolicyPage() {
  return (
    <>
      <SeoHead
        title="Privacy Policy"
        description="Read the ToolifyPro Privacy Policy covering browser-side file processing, local preferences, and Google AdSense cookie disclosures."
        canonicalPath="/privacy-policy"
      />
      <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Last updated: December 2026
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <section>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              1. Client-Side Processing &amp; Zero File Storage
            </h2>
            <p className="mt-2">
              {siteConfig.brand.fullTitle} is engineered so that tools—including text counters,
              image compressors, PDF mergers, PDF splitters, code formatters, and calculators—run
              directly in your browser. Files and text entered into our tools are not uploaded to or
              retained on our servers.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              2. Browser Preferences &amp; Local Storage
            </h2>
            <p className="mt-2">
              We store minimal interface preferences (such as your selected Light or Dark theme) in
              your browser&rsquo;s <code>localStorage</code> so your theme persists across visits.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              3. Advertising &amp; Google AdSense Cookies
            </h2>
            <p className="mt-2">
              When advertising is enabled on {siteConfig.brand.name}, third-party vendors including
              Google may use cookies to serve ads based on your prior visits to this website or
              other websites. Google&rsquo;s use of advertising cookies enables it and its partners
              to serve ads based on visits to your sites and/or other sites on the Internet. You may
              opt out of personalized advertising by visiting Google Ads Settings.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              4. Contact Information
            </h2>
            <p className="mt-2">
              If you have privacy questions, please contact us at{' '}
              <a
                href={`mailto:${siteConfig.brand.supportEmail}`}
                className="font-medium text-purple-700 underline dark:text-purple-400"
              >
                {siteConfig.brand.supportEmail}
              </a>{' '}
              or via our{' '}
              <Link to="/contact" className="font-medium text-purple-700 underline dark:text-purple-400">
                Contact Us
              </Link>{' '}
              page.
            </p>
          </section>
        </div>
      </article>
    </>
  );
}

export function TermsPage() {
  return (
    <>
      <SeoHead
        title="Terms and Conditions"
        description="Review the Terms and Conditions governing the use of ToolifyPro free online tools."
        canonicalPath="/terms"
      />
      <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Terms and Conditions
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Last updated: December 2026
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <section>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              1. Acceptance of Terms
            </h2>
            <p className="mt-2">
              By accessing or using {siteConfig.brand.fullTitle}, you agree to be bound by these
              Terms and Conditions and all applicable laws. If you disagree with any part of these
              terms, please discontinue using the website.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              2. Permitted Use
            </h2>
            <p className="mt-2">
              You may use our online utilities for personal, educational, and commercial workflows
              free of charge. You agree not to attempt to disrupt website availability, scrape
              automated requests abusively, or bypass security headers.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              3. Intellectual Property
            </h2>
            <p className="mt-2">
              The ToolifyPro brand, layout, source code, and documentation are owned by ToolifyPro.
              You retain 100% ownership and copyright over any text, images, PDFs, or code you
              process using our tools.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              4. Service Availability &amp; Modifications
            </h2>
            <p className="mt-2">
              We reserve the right to update, enhance, or retire individual utilities at any time
              without prior notice.
            </p>
          </section>
        </div>
      </article>
    </>
  );
}

export function DisclaimerPage() {
  return (
    <>
      <SeoHead
        title="Disclaimer"
        description="Read important accuracy, health, financial, and external link disclaimers for ToolifyPro utilities."
        canonicalPath="/disclaimer"
      />
      <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Disclaimer
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Last updated: December 2026
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <section>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              1. General Information &amp; Accuracy
            </h2>
            <p className="mt-2">
              All tools and calculators on {siteConfig.brand.fullTitle} are provided &ldquo;as
              is&rdquo; for general informational and productivity purposes. While we test all
              conversion formulas and file processors carefully, we make no warranties regarding
              absolute error-free accuracy for mission-critical, legal, or financial compliance.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              2. Health &amp; Financial Tools Notice
            </h2>
            <p className="mt-2">
              Results from the BMI Calculator are general screening estimates and do not constitute
              medical advice; always consult a qualified healthcare professional. Results from the
              Discount Calculator or Percentage Calculator should be double-checked before finalizing
              commercial invoices or tax filings.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              3. File Backups
            </h2>
            <p className="mt-2">
              Always keep backup copies of important PDF documents and original high-resolution
              images before compressing, splitting, or converting files.
            </p>
          </section>
        </div>
      </article>
    </>
  );
}
