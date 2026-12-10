import { describe, expect, it } from 'vitest';
import { EVENT_DATA, getTurkeyCampDayCounter } from '../event';

describe('EVENT_DATA immutable rules & single source of truth (T12)', () => {
  it('enforces official school advisor application method without personal data collection', () => {
    expect(EVENT_DATA.application.applicationMethod).toBe('school_genctek_advisor');
    expect(EVENT_DATA.application.applicationDeadline).toBeNull();
    expect(EVENT_DATA.application.applicationUrl).toBeNull();
    expect(EVENT_DATA.application.collectPersonalData).toBe(false);
    expect(EVENT_DATA.application.officialStatement).toBe(
      'Müracaatlar öğrencilerin kendi okullarındaki GençTEK danışman öğretmenlerine yapılacaktır.'
    );
  });

  it('preserves verified camp and online training separation', () => {
    expect(EVENT_DATA.slogan).toBe('Bu kez oyunu oynayan değil, tasarlayan sen ol!');
    expect(EVENT_DATA.organizer).toBe('GençTEK Konya');
    expect(EVENT_DATA.trainingPartner).toContain('Konya Teknik Üniversitesi');
    expect(EVENT_DATA.training.eligibility).toContain('Tüm GençTEK öğrencilerine açık');
    expect(EVENT_DATA.training.quotaLabel).toContain('Kontenjan sınırı yok');
    expect(EVENT_DATA.training.dates).toBe('9–13 Aralık 2026 (Çarşamba–Pazar)');
    expect(EVENT_DATA.training.hours).toBe('19:30–22:30');
    expect(EVENT_DATA.training.platform).toBe('Zoom');
    expect(EVENT_DATA.training.meetingUrl).toBe(
      'https://us04web.zoom.us/j/77981732843?pwd=3Q5PkJL00PFmvpe2VLrjomKH2hLCnX.1'
    );
    expect(EVENT_DATA.training.meetingId).toBe('779 8173 2843');
    expect(EVENT_DATA.training.meetingPasscode).toBe('p93DY5');
    expect(EVENT_DATA.training.qrCodePath).toBeNull();

    expect(EVENT_DATA.camp.dateRangeText).toBe('18–20 Aralık 2026');
    expect(EVENT_DATA.camp.startDateIso).toBe('2026-12-18');
    expect(EVENT_DATA.camp.endDateIso).toBe('2026-12-20');
    expect(EVENT_DATA.camp.durationHours).toBe(48);
    expect(EVENT_DATA.camp.quotaCount).toBe(30);
    expect(EVENT_DATA.camp.quotaText).toBe('30 erkek öğrenci');
    expect(EVENT_DATA.camp.venueShort).toBe('Mehmet Tuza Pakpen MTAL Pansiyonu');
    expect(EVENT_DATA.camp.hourlySchedule).toBeNull();
  });

  it('keeps approved stakeholder entries and local asset paths intact', () => {
    expect(EVENT_DATA.eventLogoPath).toBe('/assets/logos/konya-game-jam-logo.png');
    const partnerIds = EVENT_DATA.stakeholders.institutionalPartners.map((p) => p.id);
    expect(partnerIds).toEqual(['meb-yegitek', 'konya-mem', 'ktun']);
    for (const p of EVENT_DATA.stakeholders.institutionalPartners) {
      expect(p.logoPath).toMatch(/^\/assets\//);
    }
  });
});

describe('getTurkeyCampDayCounter Europe/Istanbul calendar boundaries (T11)', () => {
  it('returns 1 day remaining right before Istanbul midnight on 17 Dec 2026 (23:59 TRT = 20:59 UTC)', () => {
    const res = getTurkeyCampDayCounter(new Date('2026-12-17T20:59:59Z'));
    expect(res.status).toBe('upcoming');
    expect(res.daysRemaining).toBe(1);
    expect(res.label).toBe('1 GÜN KALDI');
    expect(res.label).not.toMatch(/:\d{2}|saat|dakika/i);
  });

  it('transitions to ongoing right after Istanbul midnight on 18 Dec 2026 (00:01 TRT = 17 Dec 21:01 UTC)', () => {
    const res = getTurkeyCampDayCounter(new Date('2026-12-17T21:01:00Z'));
    expect(res.status).toBe('ongoing');
    expect(res.daysRemaining).toBe(0);
    expect(res.label).toBe('KAMP SÜRÜYOR');
  });

  it('stays ongoing until 20 Dec 2026 23:59 TRT (20:59 UTC)', () => {
    const res = getTurkeyCampDayCounter(new Date('2026-12-20T20:59:59Z'));
    expect(res.status).toBe('ongoing');
    expect(res.daysRemaining).toBe(0);
  });

  it('transitions to finished right after Istanbul midnight on 21 Dec 2026 (00:01 TRT = 20 Dec 21:01 UTC)', () => {
    const res = getTurkeyCampDayCounter(new Date('2026-12-20T21:01:00Z'));
    expect(res.status).toBe('finished');
    expect(res.daysRemaining).toBe(0);
    expect(res.label).toBe('18–20 ARALIK 2026');
  });

  it('handles year boundary accurately (1 Jan 2026 00:01 TRT = 31 Dec 2025 21:01 UTC)', () => {
    const res = getTurkeyCampDayCounter(new Date('2025-12-31T21:01:00Z'));
    expect(res.status).toBe('upcoming');
    expect(res.daysRemaining).toBe(351);
  });
});
