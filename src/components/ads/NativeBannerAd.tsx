import { useEffect, useRef } from 'react';

interface NativeBannerAdProps {
  scriptSrc: string;
  containerId: string;
  label?: string;
  minHeightClass?: string;
  className?: string;
}

export function NativeBannerAd({
  scriptSrc,
  containerId,
  label = 'Advertisement',
  minHeightClass = 'min-h-[90px]',
  className = '',
}: NativeBannerAdProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !scriptSrc) return;

    const alreadyLoaded = Array.from(document.scripts).some(
      (s) => s.src === scriptSrc
    );
    if (alreadyLoaded) return;

    const script = document.createElement('script');
    script.async = true;
    script.setAttribute('fetchpriority', 'high');
    script.setAttribute('data-cfasync', 'false');
    script.src = scriptSrc;

    host.insertBefore(script, host.firstChild);

    return () => {
      if (script.parentNode === host) {
        host.removeChild(script);
      }
    };
  }, [scriptSrc]);

  return (
    <aside
      aria-label={label}
      data-ad-placement="nativeBanner"
      className={`my-6 w-full ${className}`}
    >
      <div className="flex w-full flex-col items-center justify-center rounded-xl border border-slate-200/80 bg-white/80 px-4 py-3 text-center dark:border-slate-800 dark:bg-slate-900/60">
        <span className="mb-2 text-[11px] font-medium tracking-wide text-slate-400 dark:text-slate-500">
          ADVERTISEMENT
        </span>
        <div ref={hostRef} className={`w-full max-w-full overflow-hidden ${minHeightClass}`}>
          <div id={containerId} />
        </div>
      </div>
    </aside>
  );
}
