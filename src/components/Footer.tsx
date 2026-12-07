import React from 'react';
import { EVENT_DATA } from '../data/event';
import { AudioSettings } from '../game/audio';
import { CartridgeIcon, PixelFlagpole, PixelIcon } from './PixelArt';

interface FooterProps {
  audio: AudioSettings;
  onToggleMute: () => void;
  onReplayIntro: () => void;
}

export function Footer({ audio, onToggleMute, onReplayIntro }: FooterProps) {
  return (
    <footer className="bg-[#141426] text-[#FFF1C1] pt-12 pb-10">
      <div className="section-container">
        <div className="pixel-box-gold bg-[#1E1E38] p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <CartridgeIcon stage={3} className="w-14 h-14 shrink-0" />
            <div>
              <p className="font-hud text-[10px] sm:text-xs text-[#74D378]">
                LEVEL COMPLETE · GAME READY!
              </p>
              <h2 className="mt-1 font-pixel text-2xl sm:text-3xl font-bold text-[#FFD34E]">
                SIRADAKİ OYUNU SEN TASARLA
              </h2>
              <p className="mt-1 font-body text-xs sm:text-sm text-white">
                {EVENT_DATA.slogan}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a href="#muracaat" className="pixel-btn pixel-btn-gold text-xs sm:text-sm">
              Müracaat Bilgileri
            </a>
            <a href="#etkinlik" className="pixel-btn pixel-btn-cream text-xs sm:text-sm">
              Başa Dön ↑
            </a>
            <button
              type="button"
              onClick={onToggleMute}
              aria-pressed={audio.muted}
              className="pixel-btn pixel-btn-night text-xs sm:text-sm"
            >
              <PixelIcon kind={audio.muted ? 'soundOff' : 'soundOn'} className="w-4 h-4" />
              <span>{audio.muted ? 'Sesi Aç' : 'Sesi Kapat'}</span>
            </button>
            <button
              type="button"
              onClick={onReplayIntro}
              className="pixel-btn pixel-btn-brick text-xs sm:text-sm"
            >
              Açılışı Tekrar Oynat
            </button>
          </div>
        </div>

        {/* Official Institutional & School Logo Band — clean effect-free white strip */}
        <div className="mt-8 bg-white border-4 border-[#FFD34E] p-4 sm:p-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4 items-center justify-items-center">
            {[
              EVENT_DATA.stakeholders.primaryIdentity,
              EVENT_DATA.stakeholders.trainingCommunity,
              ...EVENT_DATA.stakeholders.institutionalPartners,
              ...EVENT_DATA.stakeholders.schoolContributors,
            ]
              .filter((item) => Boolean(item.logoPath))
              .map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-center h-20 sm:h-24 w-full p-1 overflow-hidden"
                >
                  <img
                    src={item.logoPath as string}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className={`max-h-full max-w-full w-auto h-auto object-contain ${
                      item.id === 'konya-mem' ? 'scale-[1.18]' : ''
                    }`}
                  />
                </div>
              ))}
          </div>
        </div>

        <div className="mt-8 pt-6 border-t-2 border-[#FFF1C1]/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs font-body text-[#FFF1C1]/80">
          <div className="flex items-center gap-3">
            <PixelFlagpole className="w-5 h-10 shrink-0" />
            <div>
              <p className="font-pixel text-base font-bold text-white">
                {EVENT_DATA.organizer} · 2026
              </p>
              <p className="mt-0.5 text-[11px] text-[#FFD34E]">
                Kamp Ev Sahibi: Mehmet Tuza Pakpen MTAL · Web ve Tanıtım Materyalleri: Selçuklu MTAL
              </p>
              <p className="mt-1 text-[11px] text-[#FFF1C1]/75 max-w-2xl">
                {EVENT_DATA.sourceNotice}
              </p>
            </div>
          </div>
          <p className="text-[11px] text-[#89A7FF] shrink-0">
            Özgün 8-bit piksel tasarım · Haricî ticari marka ilişkisi yoktur.
          </p>
        </div>
      </div>
    </footer>
  );
}
