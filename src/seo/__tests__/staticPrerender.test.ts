import { describe, expect, it } from 'vitest';
import { EVENT_DATA } from '../../data/event';
import {
  buildStaticFallbackHtml,
  buildStructuredDataJsonLd,
  CANONICAL_URL,
} from '../staticPrerender';

describe('Static HTML prerender & Schema.org JSON-LD (TECH-07 / T13)', () => {
  it('generates valid JSON-LD separating face-to-face camp Event and online Course without fabricated clock times', () => {
    const raw = buildStructuredDataJsonLd();
    const parsed = JSON.parse(raw) as { '@graph': Record<string, unknown>[] };
    expect(Array.isArray(parsed['@graph'])).toBe(true);

    const campEvent = parsed['@graph'].find((n) => n['@type'] === 'Event');
    expect(campEvent).toBeDefined();
    expect(campEvent?.startDate).toBe('2026-12-18');
    expect(campEvent?.endDate).toBe('2026-12-20');
    expect(String(campEvent?.startDate)).not.toContain('T00:00');
    expect(campEvent?.maximumAttendeeCapacity).toBe(30);
    expect(campEvent?.url).toBe(CANONICAL_URL);

    const course = parsed['@graph'].find((n) => n['@type'] === 'Course') as
      | (Record<string, unknown> & {
          hasCourseInstance?: {
            startDate?: string;
            endDate?: string;
            location?: { url?: string; name?: string };
          };
        })
      | undefined;
    expect(course).toBeDefined();
    expect(course?.courseMode).toBe('online');
    expect(course?.url).toBe(EVENT_DATA.training.meetingUrl);
    expect(course?.hasCourseInstance?.startDate).toBe('2026-12-09');
    expect(course?.hasCourseInstance?.endDate).toBe('2026-12-13');
    expect(course?.hasCourseInstance?.location?.url).toBe(EVENT_DATA.training.meetingUrl);

    const faqPage = parsed['@graph'].find((n) => n['@type'] === 'FAQPage');
    expect(faqPage).toBeDefined();
  });

  it('produces readable no-JS static HTML with verified facts and zero personal-data forms', () => {
    const html = buildStaticFallbackHtml();
    expect(html).toContain(EVENT_DATA.slogan);
    expect(html).toContain(EVENT_DATA.camp.dateRangeText);
    expect(html).toContain(EVENT_DATA.camp.venue);
    expect(html).toContain(EVENT_DATA.camp.quotaText);
    expect(html).toContain(EVENT_DATA.training.eligibility);
    expect(html).toContain(EVENT_DATA.training.quotaLabel);
    expect(html).toContain(EVENT_DATA.training.dates ?? '');
    expect(html).toContain(EVENT_DATA.training.hours ?? '');
    expect(html).toContain(EVENT_DATA.training.platform ?? '');
    expect(html).toContain(EVENT_DATA.training.meetingUrl ?? '');
    expect(html).toContain(EVENT_DATA.training.meetingId ?? '');
    expect(html).toContain(EVENT_DATA.training.meetingPasscode ?? '');
    expect(html).toContain(EVENT_DATA.application.officialStatement);

    // No intro overlay, no personal-data collection forms
    expect(html).not.toContain('<form');
    expect(html).not.toContain('<input');
    expect(html).not.toContain('PRESS P TO START');
  });

  it('R-06: serves real 404.html without soft-404 catch-all rewrite, keeps Report-Only CSP, and aligns Node engine', async () => {
    const fs = await import('fs');
    const path = await import('path');
    const root = process.cwd();

    const notFoundHtml = fs.readFileSync(path.join(root, 'public/404.html'), 'utf-8');
    expect(notFoundHtml).toContain('noindex');
    expect(notFoundHtml).toContain('href="/"');
    expect(notFoundHtml).not.toContain('<form');

    const firebaseConfig = JSON.parse(
      fs.readFileSync(path.join(root, 'firebase.json'), 'utf-8')
    ) as {
      hosting: {
        rewrites?: Array<{ source: string; destination: string }>;
        headers?: Array<{ source: string; headers: Array<{ key: string; value: string }> }>;
      };
    };
    const hasCatchAllRewrite = (firebaseConfig.hosting.rewrites ?? []).some(
      (r) => r.source === '**' && r.destination === '/index.html'
    );
    expect(hasCatchAllRewrite).toBe(false);

    const hasReportOnlyCsp = (firebaseConfig.hosting.headers ?? []).some((h) =>
      h.headers.some((hdr) => hdr.key === 'Content-Security-Policy-Report-Only')
    );
    expect(hasReportOnlyCsp).toBe(true);

    const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf-8')) as {
      engines?: { node?: string };
    };
    expect(pkg.engines?.node).toBe('>=22.22.2');
  });
});
