import { EVENT_DATA } from '../data/event.ts';

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const CANONICAL_URL = 'https://konyagamejam.web.app/';

/**
 * Generates Schema.org JSON-LD from EVENT_DATA (single source of truth).
 * Separates the face-to-face camp Event (date-only ISO, no fabricated clock time)
 * from the online Course (unannounced dates/platform omitted rather than fabricated).
 */
export function buildStructuredDataJsonLd(): string {
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Event',
        name: EVENT_DATA.camp.title,
        url: CANONICAL_URL,
        image: `${CANONICAL_URL}assets/aistudio/image_5a9a8b91.png`,
        description: `${EVENT_DATA.slogan} ${EVENT_DATA.promoSummary}`,
        startDate: EVENT_DATA.camp.startDateIso,
        endDate: EVENT_DATA.camp.endDateIso,
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        maximumAttendeeCapacity: EVENT_DATA.camp.quotaCount,
        location: {
          '@type': 'Place',
          name: EVENT_DATA.camp.venue,
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Konya',
            addressCountry: 'TR',
          },
        },
        organizer: {
          '@type': 'Organization',
          name: EVENT_DATA.organizer,
        },
      },
      {
        '@type': 'Course',
        name: EVENT_DATA.training.title,
        description: `${EVENT_DATA.training.eligibility}. ${EVENT_DATA.training.quotaLabel}. ${EVENT_DATA.training.format}.${EVENT_DATA.training.dates ? ` ${EVENT_DATA.training.dates}` : ''}${EVENT_DATA.training.hours ? ` ${EVENT_DATA.training.hours}.` : ''}`,
        courseMode: 'online',
        ...(EVENT_DATA.training.meetingUrl ? { url: EVENT_DATA.training.meetingUrl } : {}),
        ...(EVENT_DATA.training.startDateIso && EVENT_DATA.training.endDateIso
          ? {
              hasCourseInstance: {
                '@type': 'CourseInstance',
                courseMode: 'online',
                startDate: EVENT_DATA.training.startDateIso,
                endDate: EVENT_DATA.training.endDateIso,
                ...(EVENT_DATA.training.meetingUrl
                  ? {
                      location: {
                        '@type': 'VirtualLocation',
                        name: EVENT_DATA.training.platform ?? 'Çevrim İçi',
                        url: EVENT_DATA.training.meetingUrl,
                      },
                    }
                  : {}),
              },
            }
          : {}),
        provider: {
          '@type': 'Organization',
          name: EVENT_DATA.training.provider,
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: EVENT_DATA.faq.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      },
    ],
  };

  return JSON.stringify(graph, null, 2).replace(/<\//g, '<\\/');
}

/**
 * Generates semantic static HTML inside #root so search crawlers and JS-disabled
 * visitors immediately read all verified event facts without any blocking intro overlay.
 * React replaces #root cleanly on client mount without hydration mismatch.
 */
export function buildStaticFallbackHtml(): string {
  const stakeholders = [
    ...EVENT_DATA.stakeholders.institutionalPartners,
    EVENT_DATA.stakeholders.primaryIdentity,
    EVENT_DATA.stakeholders.trainingCommunity,
    ...EVENT_DATA.stakeholders.schoolContributors,
  ];

  const faqHtml = EVENT_DATA.faq
    .map(
      (item) =>
        `<article><h3>${escapeHtml(item.question)}</h3><p>${escapeHtml(item.answer)}</p></article>`
    )
    .join('\n        ');

  const stepsHtml = EVENT_DATA.application.steps
    .map((step) => `<li>${escapeHtml(step)}</li>`)
    .join('');

  const stakeholdersHtml = stakeholders
    .map((s) => `<li><strong>${escapeHtml(s.name)}</strong> — ${escapeHtml(s.role)}</li>`)
    .join('');

  const targetsHtml = EVENT_DATA.competitions.targets
    .map(
      (t) =>
        `<article><h3>${escapeHtml(t.name)}</h3><p>${escapeHtml(t.description)}</p><p>${escapeHtml(t.note)}</p></article>`
    )
    .join('\n        ');

  return `<div class="max-w-4xl mx-auto p-6 font-mono leading-relaxed text-[#FFF1C1] bg-[#141426]">
      <header>
        <p>${escapeHtml(EVENT_DATA.organizer)} · ${escapeHtml(EVENT_DATA.conceptTitle)}</p>
        <h1>${escapeHtml(EVENT_DATA.eventName)}</h1>
        <p><strong>${escapeHtml(EVENT_DATA.slogan)}</strong></p>
        <nav aria-label="Ana gezinme" class="flex flex-wrap gap-3 mt-3">
          <a href="#training" class="text-[#FFD34E] underline">Çevrim İçi Eğitim</a>
          <a href="#game-jam" class="text-[#FFD34E] underline">Konya Game Jam</a>
          <a href="#muracaat" class="text-[#FFD34E] underline">Müracaat</a>
          <a href="#paydaslar" class="text-[#FFD34E] underline">Paydaşlar</a>
          <a href="#sss" class="text-[#FFD34E] underline">SSS</a>
        </nav>
      </header>
      <main id="main-content">
        <section id="etkinlik">
          <p>${escapeHtml(EVENT_DATA.promoSummary)}</p>
          <p><strong>${escapeHtml(EVENT_DATA.application.officialStatement)}</strong></p>
        </section>
        <section id="training">
          <h2>${escapeHtml(EVENT_DATA.training.title)}</h2>
          <p>${escapeHtml(EVENT_DATA.training.provider)} · ${escapeHtml(EVENT_DATA.training.eligibility)} · ${escapeHtml(EVENT_DATA.training.quotaLabel)}.</p>
          <ul>
            <li>Tarih: ${escapeHtml(EVENT_DATA.training.dates ?? EVENT_DATA.training.announcementFallback)}</li>
            <li>Saat: ${escapeHtml(EVENT_DATA.training.hours ?? EVENT_DATA.training.announcementFallback)}</li>
            <li>Platform: ${escapeHtml(EVENT_DATA.training.platform ?? EVENT_DATA.training.announcementFallback)}</li>
            ${
              EVENT_DATA.training.meetingId
                ? `<li>Toplantı Kimliği: ${escapeHtml(EVENT_DATA.training.meetingId)}</li>`
                : ''
            }
            ${
              EVENT_DATA.training.meetingPasscode
                ? `<li>Parola: ${escapeHtml(EVENT_DATA.training.meetingPasscode)}</li>`
                : ''
            }
          </ul>
          ${
            EVENT_DATA.training.meetingUrl
              ? `<p><a href="${escapeHtml(EVENT_DATA.training.meetingUrl)}" target="_blank" rel="noopener noreferrer" class="text-[#FFD34E] underline">${escapeHtml(EVENT_DATA.training.platform ?? 'Çevrim İçi')} Oturumuna Katıl</a></p>`
              : ''
          }
        </section>
        <section id="game-jam">
          <h2>${escapeHtml(EVENT_DATA.camp.title)}</h2>
          <ul>
            <li>Tarih: ${escapeHtml(EVENT_DATA.camp.dateRangeText)} (${escapeHtml(EVENT_DATA.camp.daysOfWeek)})</li>
            <li>Süre ve Biçim: ${escapeHtml(EVENT_DATA.camp.durationText)}, ${escapeHtml(EVENT_DATA.camp.format)}</li>
            <li>Yer: ${escapeHtml(EVENT_DATA.camp.venue)}</li>
            <li>Kamp Kontenjanı: ${escapeHtml(EVENT_DATA.camp.quotaText)}</li>
          </ul>
          <p>${escapeHtml(EVENT_DATA.camp.scheduleNote)}</p>
        </section>
        <section id="next-world">
          <h2>${escapeHtml(EVENT_DATA.competitions.heading)}</h2>
          <p>${escapeHtml(EVENT_DATA.competitions.disclaimer)}</p>
          ${targetsHtml}
        </section>
        <section id="muracaat">
          <h2>${escapeHtml(EVENT_DATA.application.heading)}</h2>
          <p><strong>${escapeHtml(EVENT_DATA.application.officialStatement)}</strong></p>
          <p>${escapeHtml(EVENT_DATA.application.subStatement)}</p>
          <ol>${stepsHtml}</ol>
          <p>${escapeHtml(EVENT_DATA.application.guidanceNote)}</p>
        </section>
        <section id="paydaslar">
          <h2>Paydaşlar ve Eğitim İş Birliği</h2>
          <ul>${stakeholdersHtml}</ul>
        </section>
        <section id="sss">
          <h2>Sıkça Sorulan Sorular</h2>
          ${faqHtml}
        </section>
      </main>
    </div>`;
}
