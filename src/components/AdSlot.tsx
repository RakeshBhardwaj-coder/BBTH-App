import { useEffect, useRef } from 'react';

export const ADSENSE_CLIENT_ID = 'ca-pub-4868529078599636';

interface AdSlotProps {
  slotId: string;
  positionLabel: string;
  enabled: boolean;
  tone?: 'light' | 'dark';
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export function AdSlot({
  slotId,
  positionLabel,
  enabled,
  tone = 'light',
}: AdSlotProps) {
  const pushedRef = useRef(false);
  const cleanSlot = slotId.trim();

  useEffect(() => {
    if (!enabled || !cleanSlot || pushedRef.current) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushedRef.current = true;
    } catch {
      // AdSense script blocked or still loading
    }
  }, [enabled, cleanSlot]);

  if (!enabled) return null;

  const wrapperBg =
    tone === 'dark'
      ? 'bg-slate-900 border-slate-800 text-slate-400'
      : 'bg-white border-slate-200 text-slate-500';

  return (
    <aside
      aria-label={`Advertisement — ${positionLabel}`}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6"
    >
      <div
        className={`border rounded-xl px-4 py-3 flex flex-col items-center justify-center min-h-[104px] ${wrapperBg}`}
      >
        <div className="w-full flex items-center justify-between text-[11px] font-mono mb-2">
          <span>Advertisement</span>
          <span>{positionLabel}</span>
        </div>

        {cleanSlot ? (
          <div className="w-full overflow-hidden">
            <ins
              className="adsbygoogle"
              style={{ display: 'block', minHeight: '90px' }}
              data-ad-client={ADSENSE_CLIENT_ID}
              data-ad-slot={cleanSlot}
              data-ad-format="auto"
              data-full-width-responsive="true"
            />
          </div>
        ) : (
          <div className="w-full py-4 text-center text-xs font-mono opacity-80">
            AdSense Slot Ready · {ADSENSE_CLIENT_ID} · Add unit slot ID in Owner Dashboard
          </div>
        )}
      </div>
    </aside>
  );
}
