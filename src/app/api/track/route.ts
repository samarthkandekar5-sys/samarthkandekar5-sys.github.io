import { NextResponse } from 'next/server';
import { site } from '@/data/site';

const trackingEndpoint = 'https://visitor-intelligence-tau.vercel.app/api/track';

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const pageUrl = typeof body.pageUrl === 'string' ? body.pageUrl : '';
  const referrer = body.referrer === null || typeof body.referrer === 'string' ? body.referrer : undefined;
  let parsedPageUrl: URL;
  try {
    parsedPageUrl = new URL(pageUrl);
  } catch {
    return NextResponse.json({ error: 'Invalid page URL.' }, { status: 422 });
  }

  if (pageUrl.length > 2048 || parsedPageUrl.origin !== new URL(site.domain).origin || (typeof referrer === 'string' && referrer.length > 2048) || referrer === undefined) {
    return NextResponse.json({ error: 'Invalid tracking data.' }, { status: 422 });
  }

  const apiKey = process.env.VISITOR_INTELLIGENCE_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: 'Visitor tracking is not configured.' }, { status: 503 });
  }

  try {
    const response = await fetch(trackingEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ apiKey, pageUrl, referrer }),
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) {
      console.error(`Visitor tracking destination returned ${response.status}.`);
      return NextResponse.json({ error: 'Visitor tracking is temporarily unavailable.' }, { status: 502 });
    }
  } catch (error) {
    console.error('Visitor tracking request failed.', error);
    return NextResponse.json({ error: 'Visitor tracking is temporarily unavailable.' }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
