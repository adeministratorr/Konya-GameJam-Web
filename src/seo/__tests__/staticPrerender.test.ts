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
    expect(campEvent?.maximumAttendeeCapacity).toBe(28);
    expect(campEvent?.url).toBe(CANONICAL_URL);

    const course = parsed['@graph'].find((n) => n['@type'] === 'Course');
    expect(course).toBeDefined();
    expect(course?.courseMode).toBe('online');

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
    expect(html).toContain(EVENT_DATA.application.officialStatement);

    // No intro overlay, no personal-data collection forms
    expect(html).not.toContain('<form');
    expect(html).not.toContain('<input');
    expect(html).not.toContain('PRESS P TO START');
  });
});
