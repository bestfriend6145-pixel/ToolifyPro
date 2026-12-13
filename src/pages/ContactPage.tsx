import { CheckCircle2, Mail, MessageSquare } from 'lucide-react';
import React, { useState } from 'react';
import { SeoHead } from '../components/seo/SeoHead';
import { siteConfig } from '../config/siteConfig';

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Tool Suggestion');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please complete your name, email address, and message.');
      return;
    }

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (!emailValid) {
      setError('Please enter a valid email address.');
      return;
    }

    if (message.trim().length < 10) {
      setError('Please provide at least 10 characters in your message.');
      return;
    }

    setSubmitted(true);
  };

  return (
    <>
      <SeoHead
        title="Contact Us"
        description="Get in touch with the ToolifyPro team for tool suggestions, bug reports, partnership inquiries, or general support."
        canonicalPath="/contact"
      />

      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          Contact Us
        </h1>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
          Have a feature request, bug report, or business inquiry? Send us a message below or email
          us directly.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-sky-50/40 p-5 dark:border-slate-800 dark:bg-slate-900">
              <Mail className="h-5 w-5 text-purple-700 dark:text-purple-400" aria-hidden="true" />
              <h2 className="font-display mt-3 text-sm font-semibold text-slate-900 dark:text-white">
                Direct Email
              </h2>
              <a
                href={`mailto:${siteConfig.brand.supportEmail}`}
                className="mt-1 block text-sm font-medium text-purple-700 hover:underline dark:text-purple-400"
              >
                {siteConfig.brand.supportEmail}
              </a>
            </div>

            <div className="rounded-xl border border-slate-200 bg-sky-50/40 p-5 dark:border-slate-800 dark:bg-slate-900">
              <MessageSquare
                className="h-5 w-5 text-sky-600 dark:text-sky-400"
                aria-hidden="true"
              />
              <h2 className="font-display mt-3 text-sm font-semibold text-slate-900 dark:text-white">
                Response Time
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                We typically reply to support inquiries and tool requests within 1–2 business days.
              </p>
            </div>
          </div>

          <div className="md:col-span-2">
            {submitted ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-8 dark:border-emerald-800 dark:bg-emerald-950/30">
                <CheckCircle2
                  className="h-8 w-8 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <h2 className="font-display mt-3 text-xl font-bold text-slate-900 dark:text-white">
                  Message Received
                </h2>
                <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
                  Thank you, {name}. Your inquiry regarding <strong>{topic}</strong> has been
                  prepared. For immediate direct correspondence, you can also reach us at{' '}
                  <a
                    href={`mailto:${siteConfig.brand.supportEmail}?subject=${encodeURIComponent(
                      `[ToolifyPro] ${topic} from ${name}`
                    )}&body=${encodeURIComponent(message)}`}
                    className="font-semibold text-purple-700 underline dark:text-purple-400"
                  >
                    {siteConfig.brand.supportEmail}
                  </a>
                  .
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName('');
                    setEmail('');
                    setMessage('');
                  }}
                  className="mt-5 rounded-lg bg-purple-700 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-800"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                {error && (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
                  >
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                    >
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Jane Doe"
                      required
                      className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-purple-600 focus:ring-2 focus:ring-purple-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                    >
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="jane@example.com"
                      required
                      className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-purple-600 focus:ring-2 focus:ring-purple-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-topic"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                  >
                    Topic
                  </label>
                  <select
                    id="contact-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-purple-600 focus:ring-2 focus:ring-purple-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  >
                    <option value="Tool Suggestion">Tool Suggestion</option>
                    <option value="Bug Report">Bug Report</option>
                    <option value="Advertising Inquiry">Advertising Inquiry</option>
                    <option value="General Support">General Support</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us how we can help..."
                    required
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white p-3.5 text-sm text-slate-900 focus:border-purple-600 focus:ring-2 focus:ring-purple-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-lg bg-purple-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-purple-800 dark:bg-purple-600 dark:hover:bg-purple-500"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
