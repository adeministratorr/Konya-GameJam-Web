import React from 'react';
import { EVENT_DATA } from '../data/event';
import { CartridgeIcon, PixelCloud } from './PixelArt';
import { RoamingParade } from './RoamingSprites';

export function TrainingWorld() {
  const { training } = EVENT_DATA;

  return (
    <section
      id="training"
      aria-labelledby="training-heading"
      className="relative overflow-hidden bg-[#E8F1FF] text-[#141426] pt-14 sm:pt-18 pb-0 border-b-4 border-[#141426]"
    >
      {/* Decorative drifting clouds */}
      <div className="pointer-events-none absolute right-8 top-8 opacity-75" aria-hidden="true">
        <PixelCloud className="w-24 h-12 animate-cloud-drift" />
      </div>
      <div className="pointer-events-none absolute left-1/3 top-4 opacity-50 hidden md:block" aria-hidden="true">
        <PixelCloud className="w-20 h-10 animate-cloud-drift" />
      </div>

      <div className="section-container relative z-10">
        {/* Header Block */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7">
            <p className="font-hud text-[11px] bg-[#43A047] text-white inline-block px-3 py-1.5 border-4 border-[#141426]">
              TRAINING · AŞAMA 1 — ÇEVRİM İÇİ EĞİTİM
            </p>
            <h2
              id="training-heading"
              className="mt-4 font-pixel text-3xl sm:text-4xl font-bold text-[#141426] [text-wrap:balance]"
            >
              {training.title}
            </h2>
            <p className="mt-4 font-body text-sm sm:text-base leading-relaxed text-[#393B57]">
              Eğitimler, <strong className="text-[#141426]">{training.provider}</strong> iş birliğiyle çevrim içi eğitim ve mentörlük desteği kapsamında verilecektir. İlk aşama{' '}
              <strong className="text-[#141426]">{training.eligibility.toLowerCase()}</strong> olup{' '}
              <strong className="text-[#256829]">{training.quotaLabel.toLowerCase()}</strong>.
            </p>
          </div>

          {/* Verified Key Facts Card */}
          <div className="lg:col-span-5 pixel-box bg-white p-5">
            <div className="flex items-center gap-3 pb-4 border-b-2 border-[#141426]/15">
              <CartridgeIcon stage={1} className="w-11 h-11 shrink-0" />
              <div>
                <p className="font-hud text-[10px] text-[#256829]">EĞİTİM BİLGİLERİ</p>
                <p className="font-pixel text-lg font-bold text-[#141426]">
                  {training.eligibility}
                </p>
              </div>
            </div>

            <dl className="mt-4 space-y-3 font-body text-xs sm:text-sm">
              <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4 border-b border-[#141426]/10 pb-2">
                <dt className="text-[#393B57]">Eğitim Ekibi</dt>
                <dd className="font-semibold sm:text-right text-[#141426]">
                  KTÜN Dijital Oyun Tasarımı Topluluğu
                </dd>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4 border-b border-[#141426]/10 pb-2">
                <dt className="text-[#393B57]">Kontenjan</dt>
                <dd className="font-bold sm:text-right text-[#256829]">
                  {training.quotaLabel}
                </dd>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4 border-b border-[#141426]/10 pb-2">
                <dt className="text-[#393B57]">Eğitim Tarih ve Saatleri</dt>
                <dd className="font-semibold sm:text-right text-[#B94C20]">
                  {training.dates ?? training.announcementFallback}
                </dd>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4">
                <dt className="text-[#393B57]">Eğitim Platformu</dt>
                <dd className="font-semibold sm:text-right text-[#B94C20]">
                  {training.platform ?? training.announcementFallback}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* General Illustrative Learning Themes */}
        <div className="mt-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
            <h3 className="font-pixel text-2xl font-bold text-[#141426]">
              Genel Öğrenme Temaları
            </h3>
            <p className="font-body text-xs text-[#393B57] max-w-xl">
              {training.themesNote}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {training.themes.map((item) => (
              <article key={item.id} className="pixel-box bg-[#FFF1C1] p-4 flex flex-col">
                <span className="font-hud text-[10px] text-[#256829]">{item.code}</span>
                <h4 className="mt-2 font-pixel text-lg font-bold text-[#141426]">
                  {item.title}
                </h4>
                <p className="mt-2 font-body text-xs leading-relaxed text-[#393B57]">
                  {item.summary}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* Overworld Roaming Characters & Grass Floor */}
      <div className="mt-8">
        <RoamingParade preset="training" />
        <div className="tile-grass-top w-full" aria-hidden="true" />
      </div>
    </section>
  );
}
