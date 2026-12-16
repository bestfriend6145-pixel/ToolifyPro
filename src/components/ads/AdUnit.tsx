import { useEffect, useRef } from 'react';
import { AdPlacementKey, siteConfig } from '../../config/siteConfig';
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
  const { adsense, nativeBanner } = siteConfig;
  const slot = adsense.slots[placement];
  const adPushedRef = useRef(false);

  const isLiveConfigured =
    adsense.enabled &&
    adsense.publisherId &&
    !adsense.publisherId.includes('XXXX');

  const isNativeBannerSlot =
    !isLiveConfigured &&
    nativeBanner.enabled &&
    nativeBanner.placement === placement;

  useEffect(() => {
    if (!isLiveConfigured || adPushedRef.current) return;

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]'
    );
    if (!existingScript) {
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
        adsense.publisherId
      )}`;
      script.crossOrigin = 'anonymous';
      document.head.appendChild(script);
    }

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      adPushedRef.current = true;
    } catch {
      // AdSense script not yet initialized or blocked by user extension
    }
  }, [isLiveConfigured, adsense.publisherId]);

  if (isNativeBannerSlot) {
    return (
      <NativeBannerAd
        scriptSrc={nativeBanner.scriptSrc}
        containerId={nativeBanner.containerId}
        label={slot.label}
        minHeightClass={slot.minHeightClass}
        className={className}
      />
    );
  }

  if (!isLiveConfigured && !adsense.showMarkedAdSpacesWhenDisabled) {
    return null;
  }

  return (
    <aside
      aria-label={slot.label}
      data-ad-placement={placement}
      className={`my-6 w-full select-none ${className}`}
    >
      <div
        className={`flex flex-col items-center justify-center rounded-xl border border-dashed border-sky-200 bg-sky-50/50 px-4 py-3 text-center dark:border-slate-800 dark:bg-slate-900/60 ${slot.minHeightClass}`}
      >
        <span className="text-[11px] font-medium tracking-wide text-slate-400 dark:text-slate-500">
          ADVERTISEMENT
        </span>

        {isLiveConfigured ? (
          <ins
            className="adsbygoogle mt-1 block w-full"
            style={{ display: 'block' }}
            data-ad-client={adsense.publisherId}
            data-ad-slot={slot.slotId}
            data-ad-format={slot.format}
            data-full-width-responsive="true"
          />
        ) : (
          <div className="mt-1 flex flex-col items-center gap-0.5">
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
              {slot.label}
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              Google AdSense Ready · {slot.recommendedSize}
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}
