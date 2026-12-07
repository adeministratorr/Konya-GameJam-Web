import React from 'react';
import { EVENT_DATA } from '../data/event';
import { MentorLabScene } from './PixelArt';
import { RoamingParade } from './RoamingSprites';

export function ApplicationInfo() {
  const { application } = EVENT_DATA;

  return (
    <section
      id="muracaat"
      aria-labelledby="application-heading"
      className="relative overflow-hidden bg-[#FFF1C1] text-[#141426] pt-14 sm:pt-18 pb-0 border-b-4 border-[#141426]"
    >
      <div className="section-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: Official Application Statement & 3 Guidance Steps */}
          <div className="lg:col-span-7">
            {/* Decorative game tag (not a fake CTA) */}
            <p className="font-hud text-[10px] bg-[#141426] text-[#FFD34E] inline-block px-3 py-1.5">
              {application.decorativeTag}
            </p>

            <h2
              id="application-heading"
              className="mt-3 font-pixel text-3xl sm:text-4xl font-bold text-[#141426]"
            >
              {application.heading}
            </h2>

            {/* Verbatim required official statement */}
            <div className="mt-4 pixel-box bg-[#FFD34E] p-5">
              <p className="font-pixel text-xl sm:text-2xl font-bold leading-snug text-[#141426]">
                {application.officialStatement}
              </p>
              <p className="mt-3 font-body text-xs sm:text-sm leading-relaxed text-[#141426]">
                {application.subStatement}
              </p>
            </div>

            {/* 3-Step Informational Flow */}
            <ol className="mt-6 space-y-3 list-none p-0 m-0">
              {application.steps.map((stepText, idx) => (
                <li
                  key={idx}
                  className="pixel-box bg-white p-4 flex items-start gap-4"
                >
                  <span className="font-hud text-xs bg-[#243F89] text-white px-2.5 py-1.5 shrink-0">
                    0{idx + 1}
                  </span>
                  <span className="font-body text-sm font-medium text-[#141426] leading-relaxed">
                    {stepText}
                  </span>
                </li>
              ))}
            </ol>

            <p className="mt-4 font-body text-xs text-[#393B57] leading-relaxed">
              {application.guidanceNote}
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <a href="#sss" className="pixel-btn pixel-btn-brick text-xs sm:text-sm">
                Sıkça Sorulan Soruları Gör
              </a>
              <a href="#training" className="pixel-btn pixel-btn-cream text-xs sm:text-sm">
                Eğitim ve Kamp Bilgilerine Dön
              </a>
            </div>
          </div>

          {/* Right: Original Pixel Art School Computer Lab / Mentor Scene */}
          <div className="lg:col-span-5">
            <div className="pixel-box bg-[#141426] p-4">
              <MentorLabScene className="w-full h-auto" />
              <div className="mt-3 pt-3 border-t-2 border-[#FFF1C1]/20 flex items-center justify-between text-xs font-body text-[#FFF1C1]">
                <span>Okul GençTEK Danışman Öğretmeni</span>
                <span className="font-hud text-[9px] text-[#74D378]">RESMÎ MÜRACAAT</span>
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-[11px] font-body text-[#FFF1C1]/90">
                <div className="bg-[#1E1E38] p-2 border border-[#FFF1C1]/20">
                  <dt className="text-[#89A7FF]">Son Müracaat Tarihi</dt>
                  <dd className="font-semibold text-[#FFD34E] mt-0.5">
                    Ayrıntılar duyurulacaktır
                  </dd>
                </div>
                <div className="bg-[#1E1E38] p-2 border border-[#FFF1C1]/20">
                  <dt className="text-[#89A7FF]">Seçim Ölçütleri</dt>
                  <dd className="font-semibold text-[#FFD34E] mt-0.5">
                    Ayrıntılar duyurulacaktır
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <RoamingParade preset="worldmap" />
      </div>
    </section>
  );
}
