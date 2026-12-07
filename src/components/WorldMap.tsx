import React from 'react';
import { EVENT_DATA } from '../data/event';
import { CartridgeIcon } from './PixelArt';
import { RoamingParade } from './RoamingSprites';

export function WorldMap() {
  return (
    <section
      id="world-map"
      aria-labelledby="world-map-heading"
      className="relative overflow-hidden bg-[#FFF1C1] text-[#141426] pt-14 sm:pt-16 pb-0 border-b-4 border-[#141426]"
    >
      <div className="section-container">
        <div className="max-w-3xl">
          <p className="font-hud text-[11px] text-[#B94C20]">
            DÜNYA SEÇİMİ · BOŞ KARTUŞTAN ÇALIŞAN OYUNA
          </p>
          <h2
            id="world-map-heading"
            className="mt-2 font-pixel text-3xl sm:text-4xl font-bold text-[#141426] [text-wrap:balance]"
          >
            Etkinlik Haritası ve Kartuş Yolculuğu
          </h2>
          <p className="mt-3 font-body text-sm sm:text-base text-[#393B57] leading-relaxed">
            Çevrim içi eğitimden 48 saatlik Konya Game Jam kampına, mini oyundan yarışma hedeflerine kadar tüm aşamalara doğrudan geçebilirsin. Hiçbir bölüm kilitli değildir.
          </p>
        </div>

        {/* Stage Select Nodes with Dashed Pixel Path */}
        <div className="relative mt-10">
          {/* Connecting dashed horizontal line on desktop */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-14 left-12 right-12 h-2 border-t-4 border-dashed border-[#B94C20]"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 relative z-10">
            {EVENT_DATA.worldMap.map((node, index) => (
              <a
                key={node.id}
                href={node.href}
                className="group pixel-box bg-white p-5 flex flex-col justify-between no-underline text-[#141426] hover:bg-[#FFD34E] transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-hud text-[10px] bg-[#141426] text-[#FFD34E] px-2.5 py-1">
                      {node.code}
                    </span>
                    <span className="font-hud text-[10px] text-[#393B57]">
                      0{index + 1}
                    </span>
                  </div>

                  <div className="my-5 flex items-center gap-3">
                    <CartridgeIcon stage={node.cartridgeStage} className="w-12 h-12 shrink-0" />
                    <div>
                      <p className="font-hud text-[9px] text-[#B94C20]">
                        {node.cartridgeLabel}
                      </p>
                      <h3 className="mt-1 font-pixel text-xl font-bold text-[#141426]">
                        {node.title}
                      </h3>
                    </div>
                  </div>

                  <p className="font-body text-xs sm:text-sm text-[#393B57] group-hover:text-[#141426] leading-relaxed">
                    {node.subtitle}
                  </p>
                </div>

                <span className="mt-5 inline-flex items-center gap-1 font-pixel text-sm font-bold text-[#B94C20] group-hover:text-[#141426]">
                  Bölüme Git →
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Living 8-bit characters roaming along the map floor */}
      <div className="mt-8">
        <RoamingParade preset="worldmap" />
        <div className="h-2 w-full bg-[#B94C20] border-t-4 border-[#141426]" aria-hidden="true" />
      </div>
    </section>
  );
}
