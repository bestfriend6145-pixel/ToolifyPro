import { useEffect, useRef } from 'react';
import { AdPlacementKey, siteConfig } from '../../config/siteConfig';
import { useAdSettings } from '../../context/AdSettingsContext';
import { NativeBannerAd } from './NativeBannerAd';

interface AdUnitProps {
  placement: AdPlacementKey;
  className?: string;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export function AdUnit({ placement, className = '' }: AdUnitProps) {
  const { settings } = useAdSettings();
  const slot = siteConfig.adsense.slots[placement];
  const adPushedRef = useRef(false);

  const placementEnabledMap: Record<AdPlacementKey, boolean> = {
    headerBanner: settings.headerEnabled,
    homepageMiddle: settings.homepageEnabled,
    sidebarDesktop: settings.blogSidebarEnabled,
    blogSidebar: settings.blogSidebarEnabled,
    inArticle: settings.inArticleEnabled,
    belowArticle: settings.belowArticleEnabled,
    inContent: settings.homepageEnabled,
    footerBanner: settings.footerEnabled,
  };

  const slotIdMap: Record<AdPlacementKey, string> = {
    headerBanner: settings.headerSlotId || slot.slotId,
    homepageMiddle: settings.homepageSlotId || slot.slotId,
    sidebarDesktop: settings.blogSidebarSlotId || slot.slotId,
    blogSidebar: settings.blogSidebarSlotId || slot.slotId,
    inArticle: settings.inArticleSlotId || slot.slotId,
    belowArticle: settings.belowArticleSlotId || slot.slotId,
    inContent: settings.homepageSlotId || slot.slotId,
    footerBanner: settings.footerSlotId || slot.slotId,
  };

  const isPlacementEnabled = placementEnabledMap[placement];
  const activeSlotId = slotIdMap[placement];

  const isLiveConfigured =
    settings.adsenseEnabled &&
    Boolean(settings.adsensePublisherId) &&
    !settings.adsensePublisherId.includes('XXXX') &&
    Boolean(activeSlotId);

  const isNativeBannerSlot =
    settings.nativeBannerEnabled &&
    settings.nativeBannerPlacement === placement &&
    Boolean(settings.nativeBannerScriptUrl) &&
    Boolean(settings.nativeBannerContainerId);

  useEffect(() => {
    if (!isPlacementEnabled || !isLiveConfigured || isNativeBannerSlot || adPushedRef.current) {
      return;
    }

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]'
    );
    if (!existingScript) {
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
        settings.adsensePublisherId
      )}`;
      script.crossOrigin = 'anonymous';
      document.head.appendChild(script);
    }

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      adPushedRef.current = true;
    } catch {
      // AdSense script not yet initialized or blocked by browser extension
    }
  }, [isPlacementEnabled, isLiveConfigured, isNativeBannerSlot, settings.adsensePublisherId]);

  if (!isPlacementEnabled) {
    return null;
  }

  if (isNativeBannerSlot) {
    return (
      <NativeBannerAd
        scriptSrc={settings.nativeBannerScriptUrl}
        containerId={settings.nativeBannerContainerId}
        label={slot.label}
        minHeightClass={slot.minHeightClass}
        className={className}
      />
    );
  }

  if (!isLiveConfigured && !settings.showPlaceholders) {
    return null;
  }

  return (
    <aside
      aria-label={slot.label}
      data-ad-placement={placement}
      className={`my-6 w-full select-none ${className}`}
    >
      <div
        className={`flex flex-col items-center justify-center rounded-xl px-4 py-3 text-center ${
          isLiveConfigured
            ? 'border border-slate-200/70 bg-white dark:border-slate-800 dark:bg-slate-900/40'
            : 'border border-dashed border-sky-200 bg-sky-50/50 dark:border-slate-800 dark:bg-slate-900/60'
        } ${slot.minHeightClass}`}
      >
        <span className="text-[11px] font-medium tracking-wide text-slate-400 dark:text-slate-500">
          ADVERTISEMENT
        </span>

        {isLiveConfigured ? (
          <ins
            className="adsbygoogle mt-1 block w-full"
            style={{ display: 'block' }}
            data-ad-client={settings.adsensePublisherId}
            data-ad-slot={activeSlotId}
            data-ad-format={slot.format}
            data-full-width-responsive="true"
          />
        ) : (
          <div className="mt-1 flex flex-col items-center gap-0.5">
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
              {slot.label}
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              {settings.networkLabel} Ready · {slot.recommendedSize}
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}
