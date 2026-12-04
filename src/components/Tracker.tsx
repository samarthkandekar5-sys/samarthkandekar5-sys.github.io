'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

export default function Tracker() {
  const pathname = usePathname();
  const lastTrackedPath = useRef('');

  useEffect(() => {
    if (!pathname || lastTrackedPath.current === pathname) return;
    lastTrackedPath.current = pathname;

    async function trackPage() {
      try {
        const response = await fetch('/api/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            pageUrl: typeof window !== 'undefined' ? window.location.href : '',
            referrer: typeof document !== 'undefined' ? document.referrer || null : null,
          }),
        });
        if (!response.ok) console.error(`Visitor tracking failed with status ${response.status}.`);
      } catch (error) {
        console.error('Visitor tracking request failed.', error);
      }
    }

    void trackPage();
  }, [pathname]);

  return null;
}
