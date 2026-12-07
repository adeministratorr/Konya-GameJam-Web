import React from 'react';
import { EVENT_DATA } from '../data/event';
import { CartridgeIcon, PixelPipe } from './PixelArt';
import { PixelPipeSprout, RoamingParade } from './RoamingSprites';

export function JamWorld() {
  const { camp } = EVENT_DATA;

  return (
    <section
      id="game-jam"
      aria-labelledby="jam-heading"
      className="relative overflow-hidden bg-[#182B62] text-[#FFF1C1]"
    >
      {/* Green Pipe Transition Band */}
      <div className="w-full bg-[#43A047] border-b-4 border-[#141426] py-3">
        <div className="section-container flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative pt-4 shrink-0">
              <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-8 h-8 overflow-hidden pointer-events-none" aria-hidden="true">
                <div className="animate-pipe-peek">
                  <PixelPipeSprout className="w-8 h-8" />
                </div>
              </div>
              <PixelPipe className="w-12 h-14 relative z-10" />
            </div>
            <div>
              <p className="font-hud text-[10px] text-[#141426]">YERALTINA GEÇİŞ</p>
              <p className="font-pixel text-lg sm:text-xl font-bold text-white drop-shadow-[2px_2px_0_#141426]">
                AŞAMA 2 · 48 SAATLİK KONYA GAME JAM KAMPI
              </p>
            </div>
          </div>
          <span className="hidden sm:inline-block font-hud text-[10px] bg-[#141426] text-[#FFD34E] px-3 py-1.5">
            {camp.dateRangeText.toUpperCase()}
          </span>
        </div>
      </div>

      {/* Underground Blue Brick Main Content */}
      <div className="tile-underground-brick pt-14 sm:pt-18 pb-0 border-b-4 border-[#141426]">
        <div className="section-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Camp Brief */}
            <div className="lg:col-span-7">
              <p className="font-hud text-[11px] bg-[#141426] text-[#FFD34E] inline-block px-3 py-1.5 border-2 border-[#FFD34E]">
                GAME JAM · YÜZ YÜZE & KONAKLAMALI
              </p>
              <h2
                id="jam-heading"
                className="mt-4 font-pixel text-3xl sm:text-4xl font-bold text-white [text-wrap:balance]"
              >
                {camp.title}
              </h2>
              <p className="mt-4 font-body text-sm sm:text-base leading-relaxed text-[#FFF1C1]">
                Öğrenciler 48 saat boyunca takım hâlinde oyun fikirleri geliştirecek, tasarlayacak, kodlayacak ve çalışan dijital oyunlar ortaya koymaya çalışacaktır.{' '}
                <strong className="text-[#FFD34E]">{EVENT_DATA.purpose}</strong>
              </p>

              <div className="mt-6 pixel-box-light bg-[#141426] p-5">
                <h3 className="font-pixel text-lg font-bold text-[#FFD34E]">
                  Müracaat ve Kamp Programı Durumu
                </h3>
                <p className="mt-2 font-body text-xs sm:text-sm leading-relaxed text-[#FFF1C1]">
                  <strong>Müracaat yöntemi bellidir:</strong> Okul GençTEK danışman öğretmenine başvurulur. {camp.scheduleNote}
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <a href="#muracaat" className="pixel-btn pixel-btn-gold text-xs sm:text-sm">
                    Müracaat Bilgilerini Gör
                  </a>
                  <a href="#play" className="pixel-btn pixel-btn-cream text-xs sm:text-sm">
                    48 Saatlik Süreci Oyunda Dene
                  </a>
                </div>
              </div>
            </div>

            {/* Right Camp Verified Specs */}
            <div className="lg:col-span-5 pixel-box-gold bg-[#141426] p-5">
              <div className="flex items-center gap-3 pb-4 border-b-2 border-[#FFF1C1]/20">
                <CartridgeIcon stage={2} className="w-11 h-11 shrink-0" />
                <div>
                  <p className="font-hud text-[10px] text-[#74D378]">KAMP ÖZETİ</p>
                  <p className="font-pixel text-lg font-bold text-white">
                    {camp.dateRangeText} ({camp.daysOfWeek})
                  </p>
                </div>
              </div>

              <dl className="mt-4 space-y-3 font-body text-xs sm:text-sm">
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4 border-b border-[#FFF1C1]/15 pb-2">
                  <dt className="text-[#89A7FF]">Süre</dt>
                  <dd className="font-bold sm:text-right text-white tabular-nums">{camp.durationText}</dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4 border-b border-[#FFF1C1]/15 pb-2">
                  <dt className="text-[#89A7FF]">Biçim</dt>
                  <dd className="font-semibold sm:text-right text-white">{camp.format}</dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4 border-b border-[#FFF1C1]/15 pb-2">
                  <dt className="text-[#89A7FF]">Yer</dt>
                  <dd className="font-semibold sm:text-right text-white">{camp.venue}</dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4 border-b border-[#FFF1C1]/15 pb-2">
                  <dt className="text-[#89A7FF]">Kamp Kontenjanı</dt>
                  <dd className="font-bold sm:text-right text-[#FFD34E] tabular-nums">
                    {camp.quotaText}
                  </dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4">
                  <dt className="text-[#89A7FF]">Saatlik Program</dt>
                  <dd className="font-semibold sm:text-right text-[#FFD34E]">
                    Ayrıntılar duyurulacaktır
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Illustrative 6-step Production Strip */}
          <div className="mt-10 bg-[#141426] pixel-box-light p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
              <h3 className="font-pixel text-2xl font-bold text-[#FFD34E]">
                Genel Üretim Akışı
              </h3>
              <p className="font-body text-xs text-[#FFF1C1]/85 max-w-xl">
                {camp.workflowNote}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {camp.workflow.map((step) => (
                <div
                  key={step.id}
                  className="border-2 border-[#6488FF] bg-[#1E2B58] p-3 flex flex-col justify-between"
                >
                  <span className="font-hud text-[10px] text-[#FFD34E]">{step.stepNumber}</span>
                  <p className="mt-2 font-pixel text-lg font-bold text-white">{step.label}</p>
                  <p className="mt-1 font-body text-[11px] leading-snug text-[#FFF1C1]/90">
                    {step.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Underground Roaming Critters */}
        <div className="mt-8">
          <RoamingParade preset="underground" />
          <div className="h-3 w-full bg-[#141426] border-t-4 border-[#6488FF]" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
