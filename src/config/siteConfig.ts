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
  | 'blogSidebar'
  | 'inArticle'
  | 'belowArticle'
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
   * 1. Set `enabled: true` (or manage live in /admin -> Advertising)
   * 2. Verify `publisherId` matches your AdSense Publisher ID
   * 3. Replace each `slotId` below with the corresponding Ad Unit ID from your AdSense dashboard.
   */
  adsense: {
    enabled: false,
    publisherId: 'ca-pub-6934567114228114',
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
        label: 'Homepage Banner Advertisement',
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
      blogSidebar: {
        id: 'ad-blog-sidebar',
        label: 'Blog Sidebar Advertisement',
        slotId: '1000000006',
        format: 'vertical',
        recommendedSize: '300 × 600 / 300 × 250',
        minHeightClass: 'min-h-[250px]',
      },
      inArticle: {
        id: 'ad-in-article',
        label: 'In-Article Advertisement',
        slotId: '1000000007',
        format: 'auto',
        recommendedSize: 'Responsive In-Article',
        minHeightClass: 'min-h-[110px]',
      },
      belowArticle: {
        id: 'ad-below-article',
        label: 'Below Article Advertisement',
        slotId: '1000000008',
        format: 'horizontal',
        recommendedSize: '728 × 250 / Responsive',
        minHeightClass: 'min-h-[120px]',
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
   * Native Banner Advertisement configuration
   * Change `placement` to move it to another single-instance slot (e.g. 'footerBanner', 'headerBanner', 'homepageMiddle')
   * or set `enabled: false` to disable it.
   */
  nativeBanner: {
    enabled: true,
    placement: 'footerBanner' as AdPlacementKey,
    scriptSrc: 'https://bicea.org/21/af3e89f2f7c4e9edb09bcf7ed52632cb',
    containerId: 'container-af3e89f2f7c4e9edb09bcf7ed52632cb',
  },

  /**
   * Monetization Service Worker configuration
   * Attached worker script path: /assets/aistudio/sw_8b40e596.js
   */
  monetizationServiceWorker: {
    enabled: true,
    rootPath: '/sw.js',
    scriptPath: '/assets/aistudio/sw_8b40e596.js',
  },
};
