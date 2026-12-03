'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

export function VisitorTracker() {
  const pathname = usePathname();
  const lastTrackedPath = useRef('');

  useEffect(() => {
    if (!pathname || lastTrackedPath.current === pathname) return;
    lastTrackedPath.current = pathname;

    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        pageUrl: window.location.href,
        referrer: document.referrer || null,
      }),
    }).then((response) => {
      if (!response.ok) console.error(`Visitor tracking failed with status ${response.status}.`);
    }).catch((error: unknown) => {
      console.error('Visitor tracking request failed.', error);
    });
  }, [pathname]);

  return null;
}
