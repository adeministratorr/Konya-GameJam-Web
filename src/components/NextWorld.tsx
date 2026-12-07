import React from 'react';
import { EVENT_DATA } from '../data/event';
import { CartridgeIcon, PixelCastle, PixelCloud, PixelFlagpole } from './PixelArt';
import { RoamingParade } from './RoamingSprites';

export function NextWorld() {
  const { competitions } = EVENT_DATA;

  return (
    <section
      id="next-world"
      aria-labelledby="next-world-heading"
      className="relative overflow-hidden bg-[#6488FF] text-[#141426] pt-14 sm:pt-18"
    >
      {/* Drifting pixel clouds */}
      <div className="pointer-events-none absolute inset-x-0 top-6 flex justify-between px-6 sm:px-16 opacity-85" aria-hidden="true">
        <PixelCloud className="w-20 h-10 sm:w-28 sm:h-14 animate-cloud-drift" />
        <PixelCloud className="hidden sm:block w-24 h-12 mt-6 animate-cloud-drift" />
      </div>

      <div className="section-container relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7">
            <p className="font-hud text-[11px] bg-[#141426] text-[#FFD34E] inline-block px-3 py-1.5 border-2 border-[#FFF1C1]">
              NEXT WORLD · YARIŞMA HEDEFLERİ
            </p>
            <h2
              id="next-world-heading"
              className="mt-4 font-pixel text-3xl sm:text-4xl font-bold text-white drop-shadow-[3px_3px_0_#141426] [text-wrap:balance]"
            >
              {competitions.heading}
            </h2>
            <p className="mt-4 bg-[#FFF1C1] pixel-box p-4 font-body text-xs sm:text-sm leading-relaxed text-[#141426]">
              {competitions.disclaimer}
            </p>
          </div>

          {/* Pixel Flagpole & Original Castle Scene */}
          <div className="lg:col-span-5 flex items-end justify-center lg:justify-end gap-4">
            <PixelFlagpole className="w-12 h-32 sm:w-14 sm:h-36 shrink-0" />
            <PixelCastle className="w-36 h-32 sm:w-44 sm:h-40 shrink-0" />
          </div>
        </div>

        {/* Two Competition Target Gates / Cartridge Cards */}
        <div className="mt-8 pb-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {competitions.targets.map((target) => (
            <article key={target.id} className="pixel-box bg-[#FFF1C1] p-5 sm:p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="font-hud text-[10px] bg-[#243F89] text-white px-2.5 py-1">
                    {target.code} · HEDEF / FIRSAT
                  </span>
                  <CartridgeIcon stage={3} className="w-10 h-10 shrink-0" />
                </div>

                {target.logoPath && (
                  <div className="mt-4 bg-white border-2 border-[#141426] p-3 sm:p-4 flex items-center justify-center shadow-[3px_3px_0_#141426]">
                    <img
                      src={target.logoPath}
                      alt={`${target.name} resmî logosu`}
                      referrerPolicy="no-referrer"
                      className="h-24 sm:h-28 w-auto max-w-full object-contain"
                    />
                  </div>
                )}

                <h3 className="mt-4 font-pixel text-2xl font-bold text-[#141426] leading-snug">
                  {target.name}
                </h3>
                <p className="mt-2 font-body text-xs sm:text-sm leading-relaxed text-[#393B57]">
                  {target.description}
                </p>

                {target.details && target.details.length > 0 && (
                  <dl className="mt-4 space-y-2 bg-white border-2 border-[#141426] p-3.5 font-body text-xs">
                    {target.details.map((row) => (
                      <div
                        key={row.label}
                        className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-3 border-b border-[#141426]/10 last:border-b-0 pb-1.5 last:pb-0"
                      >
                        <dt className="font-bold text-[#243F89] shrink-0">{row.label}</dt>
                        <dd className="text-[#141426] sm:text-right">{row.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>

              <div className="mt-4 pt-3 border-t-2 border-[#141426]/15 space-y-3">
                {target.officialUrl && (
                  <a
                    href={target.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pixel-btn pixel-btn-gold text-xs sm:text-sm w-full"
                  >
                    {target.officialLinkLabel ?? 'Resmî Şartname Sayfası'} ↗
                  </a>
                )}
                <p className="font-body text-xs font-semibold text-[#B94C20]">
                  {target.note}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Castle Ground Roaming Parade & Brick Floor */}
      <div className="relative z-10">
        <RoamingParade preset="castle" />
        <div className="tile-grass-top w-full" aria-hidden="true" />
        <div className="tile-brick-ground h-8 w-full" aria-hidden="true" />
      </div>
    </section>
  );
}
