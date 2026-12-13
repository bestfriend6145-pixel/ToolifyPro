export interface AdSlotConfig {
  id: string;
  label: string;
  slotId: string;
  format: 'horizontal' | 'rectangle' | 'vertical' | 'auto';
  recommendedSize: string;
  minHeightClass: string;
}

export type AdPlacementKey =
  | 'headerBanner'
  | 'homepageMiddle'
  | 'sidebarDesktop'
  | 'inContent'
  | 'footerBanner';

export const siteConfig = {
  brand: {
    name: 'ToolifyPro',
    tagline: 'Free Online Tools',
    fullTitle: 'ToolifyPro – Free Online Tools',
    description:
      'Free, fast, secure and easy-to-use browser-based online tools for everyday tasks.',
    domain: 'https://toolifypro.vercel.app',
    supportEmail: 'support@toolifypro.com',
    copyrightYear: new Date().getFullYear(),
  },

  /**
   * Google AdSense Configuration
   * ---------------------------------------------------------
   * To activate real Google AdSense ads:
   * 1. Set `enabled: true`
   * 2. Replace `publisherId` with your real AdSense Publisher ID (e.g. "ca-pub-1234567890123456")
   * 3. Replace each `slotId` below with the corresponding Ad Unit ID from your AdSense dashboard.
   */
  adsense: {
    enabled: false,
    publisherId: 'ca-pub-XXXXXXXXXXXXXXXX',
    showMarkedAdSpacesWhenDisabled: true,
    slots: {
      headerBanner: {
        id: 'ad-header-banner',
        label: 'Header Advertisement',
        slotId: '1000000001',
        format: 'horizontal',
        recommendedSize: '728 × 90 Leaderboard',
        minHeightClass: 'min-h-[90px]',
      },
      homepageMiddle: {
        id: 'ad-homepage-middle',
        label: 'Homepage Advertisement',
        slotId: '1000000002',
        format: 'horizontal',
        recommendedSize: '970 × 90 / Responsive',
        minHeightClass: 'min-h-[100px]',
      },
      sidebarDesktop: {
        id: 'ad-sidebar-desktop',
        label: 'Sidebar Advertisement',
        slotId: '1000000003',
        format: 'vertical',
        recommendedSize: '300 × 600 / 300 × 250',
        minHeightClass: 'min-h-[260px]',
      },
      inContent: {
        id: 'ad-in-content',
        label: 'Content Section Advertisement',
        slotId: '1000000004',
        format: 'auto',
        recommendedSize: '728 × 90 / Responsive',
        minHeightClass: 'min-h-[100px]',
      },
      footerBanner: {
        id: 'ad-footer-banner',
        label: 'Footer Advertisement',
        slotId: '1000000005',
        format: 'horizontal',
        recommendedSize: '728 × 90 Leaderboard',
        minHeightClass: 'min-h-[90px]',
      },
    } satisfies Record<AdPlacementKey, AdSlotConfig>,
  },

  /**
   * Optional Service Worker configuration (disabled by default during local preview).
   * Attached worker script path: /assets/aistudio/sw__1__0ea71917.js
   */
  monetizationServiceWorker: {
    enabled: false,
    scriptPath: '/assets/aistudio/sw__1__0ea71917.js',
  },
};
