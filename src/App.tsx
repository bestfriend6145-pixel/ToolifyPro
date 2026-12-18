/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { Layout } from './components/layout/Layout';
import { siteConfig } from './config/siteConfig';
import { AdSettingsProvider } from './context/AdSettingsContext';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { AllToolsPage } from './pages/AllToolsPage';
import { BlogArticlePage } from './pages/BlogArticlePage';
import { BlogHomePage } from './pages/BlogHomePage';
import { CategoryPage } from './pages/CategoryPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import {
  DisclaimerPage,
  PrivacyPolicyPage,
  TermsPage,
} from './pages/LegalPages';
import { NotFoundPage } from './pages/NotFoundPage';
import { ToolPage } from './pages/ToolPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export default function App() {
  useEffect(() => {
    if (
      siteConfig.monetizationServiceWorker.enabled &&
      'serviceWorker' in navigator
    ) {
      navigator.serviceWorker
        .register(siteConfig.monetizationServiceWorker.rootPath)
        .catch(() => {
          // ignore registration errors in unsupported contexts
        });
    }
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <AdSettingsProvider>
            <BrowserRouter>
              <ScrollToTop />
              <Layout>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/tools" element={<AllToolsPage />} />
                  <Route path="/tools/:slug" element={<ToolPage />} />
                  <Route path="/category/:categoryId" element={<CategoryPage />} />
                  <Route path="/blog" element={<BlogHomePage />} />
                  <Route path="/blog/category/:categorySlug" element={<BlogHomePage />} />
                  <Route path="/blog/:slug" element={<BlogArticlePage />} />
                  <Route path="/admin" element={<AdminPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                  <Route path="/terms" element={<TermsPage />} />
                  <Route path="/disclaimer" element={<DisclaimerPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Layout>
            </BrowserRouter>
          </AdSettingsProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
