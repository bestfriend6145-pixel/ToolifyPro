import React from 'react';
import { AdUnit } from '../ads/AdUnit';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar />

      {/* Header Advertisement Slot (Cleanly separated from navigation & main content) */}
      <div className="border-b border-slate-100 bg-slate-50/70 dark:border-slate-900 dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 py-1 sm:px-6 lg:px-8">
          <AdUnit placement="headerBanner" className="my-2" />
        </div>
      </div>

      <main className="flex-1">{children}</main>

      {/* Footer Advertisement Slot (Cleanly separated above footer) */}
      <div className="border-t border-slate-100 bg-slate-50/60 dark:border-slate-900 dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
          <AdUnit placement="footerBanner" className="my-3" />
        </div>
      </div>

      <Footer />
    </div>
  );
}
