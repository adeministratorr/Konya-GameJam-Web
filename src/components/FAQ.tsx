import React, { useState } from 'react';
import { EVENT_DATA } from '../data/event';
import { RoamingParade } from './RoamingSprites';

export function FAQ() {
  const [openId, setOpenId] = useState<string | null>(EVENT_DATA.faq[0]?.id ?? null);

  return (
    <section
      id="sss"
      aria-labelledby="faq-heading"
      className="relative overflow-hidden bg-[#E8F1FF] text-[#141426] pt-14 sm:pt-18 pb-0 border-b-4 border-[#141426]"
    >
      <div className="section-container">
        <div className="max-w-3xl">
          <p className="font-hud text-[11px] text-[#B94C20]">
            SIKÇA SORULAN SORULAR
          </p>
          <h2
            id="faq-heading"
            className="mt-2 font-pixel text-3xl sm:text-4xl font-bold text-[#141426]"
          >
            Merak Edilenler (SSS)
          </h2>
          <p className="mt-2 font-body text-xs sm:text-sm text-[#393B57]">
            Tüm yanıtlar 7 Aralık 2026 tarihli güncel GençTEK Konya etkinlik bilgilerine dayanmaktadır.
          </p>
        </div>

        <div className="mt-8 max-w-4xl space-y-3">
          {EVENT_DATA.faq.map((item, idx) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            return (
              <div key={item.id} className="pixel-box bg-white">
                <h3 className="m-0">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="w-full min-h-[52px] px-4 py-3.5 sm:px-5 flex items-center justify-between gap-4 text-left bg-transparent border-0 cursor-pointer hover:bg-[#FFF1C1] transition-colors"
                  >
                    <span className="font-pixel text-base sm:text-lg font-bold text-[#141426]">
                      <span className="font-hud text-[10px] text-[#243F89] mr-2.5">
                        0{idx + 1}
                      </span>
                      {item.question}
                    </span>
                    <span
                      aria-hidden="true"
                      className="font-hud text-xs bg-[#141426] text-[#FFD34E] px-2 py-1 shrink-0"
                    >
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>
                </h3>
                <div
                  id={panelId}
                  hidden={!isOpen}
                  className="px-4 pb-4 pt-2 sm:px-5 border-t-2 border-[#141426]/15 bg-[#FDF9ED]"
                >
                  <p className="font-body text-xs sm:text-sm leading-relaxed text-[#393B57]">
                    {item.answer}
                  </p>
                  {item.id === 'faq-apply' && (
                    <a
                      href="#muracaat"
                      className="inline-block mt-3 font-pixel text-sm font-bold text-[#B94C20] underline underline-offset-4"
                    >
                      Müracaat bölümüne git →
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-8">
        <RoamingParade preset="footer" />
        <div className="tile-grass-top w-full" aria-hidden="true" />
      </div>
    </section>
  );
}
