import React, { useEffect, useRef, useState } from 'react';
import { EVENT_DATA, getTurkeyCampDayCounter, TurkeyCalendarCountdown } from '../data/event';
import { retroAudio } from '../game/audio';
import {
  DeveloperSprite,
  PixelCloud,
  PixelIcon,
  PixelPipe,
  PixelQuestionBlock,
} from './PixelArt';
import { PixelPipeSprout, RoamingParade } from './RoamingSprites';

const BLOCK_TIPS = [
  `${EVENT_DATA.training.title}: ${EVENT_DATA.training.dates ?? EVENT_DATA.training.announcementFallback}${EVENT_DATA.training.hours ? ` · ${EVENT_DATA.training.hours}` : ''}${EVENT_DATA.training.platform ? ` (${EVENT_DATA.training.platform})` : ''} · ${EVENT_DATA.training.eligibility}.`,
  `${EVENT_DATA.camp.title}: ${EVENT_DATA.camp.dateRangeText} (${EVENT_DATA.camp.daysOfWeek}) · ${EVENT_DATA.camp.durationText}.`,
  `Kamp yeri: ${EVENT_DATA.camp.venueShort} · Kontenjan: ${EVENT_DATA.camp.quotaText}.`,
  EVENT_DATA.application.officialStatement,
];

export function EventHero() {
  const [hitCount, setHitCount] = useState(0);
  const [jumping, setJumping] = useState(false);
  const [blockImpact, setBlockImpact] = useState(false);
  const [popId, setPopId] = useState(0);
  const [popKind, setPopKind] = useState<'coin' | 'mushroom'>('coin');
  const [dayCounter, setDayCounter] = useState<TurkeyCalendarCountdown>(() =>
    getTurkeyCampDayCounter()
  );
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  // Refresh Europe/Istanbul calendar counter on day rollover, tab return, or window focus (TECH-06)
  useEffect(() => {
    const refreshCounter = () => {
      const next = getTurkeyCampDayCounter();
      setDayCounter((prev) =>
        prev.status === next.status &&
        prev.daysRemaining === next.daysRemaining &&
        prev.label === next.label
          ? prev
          : next
      );
    };

    const handleVisibility = () => {
      if (!document.hidden) {
        refreshCounter();
      }
    };

    const intervalId = window.setInterval(refreshCounter, 60_000);
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', refreshCounter);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', refreshCounter);
    };
  }, []);

  const handleQuestionHit = () => {
    if (jumping) return;
    retroAudio.unlock();
    retroAudio.playSfx('jump');

    // Clear any leftover timers safely
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    const nextCount = hitCount + 1;
    const isMushroom = nextCount % 3 === 0;
    setJumping(true);

    // Phase 2: Exact head-to-block impact at 140ms
    const impactTimer = window.setTimeout(() => {
      setBlockImpact(true);
      setHitCount(nextCount);
      setPopKind(isMushroom ? 'mushroom' : 'coin');
      setPopId((p) => p + 1);
      retroAudio.playSfx(isMushroom ? 'powerup' : 'block');
      if (!isMushroom) {
        window.setTimeout(() => retroAudio.playSfx('coin'), 55);
      }
    }, 140);

    const releaseImpactTimer = window.setTimeout(() => {
      setBlockImpact(false);
    }, 340);

    // Phase 3: Character lands cleanly on brick floor
    const landTimer = window.setTimeout(() => {
      setJumping(false);
    }, 390);

    timersRef.current.push(impactTimer, releaseImpactTimer, landTimer);
  };

  const activeTip = hitCount > 0 ? BLOCK_TIPS[(hitCount - 1) % BLOCK_TIPS.length] : null;

  return (
    <section
      id="etkinlik"
      aria-labelledby="hero-heading"
      className="relative overflow-hidden bg-[#6488FF] text-[#141426]"
    >
      {/* Parallax Layer 1: Clouds */}
      <div
        className="pointer-events-none absolute inset-x-0 top-6 flex justify-between px-4 sm:px-14 opacity-95"
        aria-hidden="true"
      >
        <PixelCloud className="w-24 h-12 sm:w-32 sm:h-16 animate-cloud-drift" />
        <PixelCloud className="w-20 h-10 sm:w-28 sm:h-14 mt-10 animate-cloud-drift" />
        <PixelCloud className="hidden md:block w-28 h-14 animate-cloud-drift" />
      </div>

      <div className="section-container relative z-10 pt-8 pb-10 sm:pt-10 sm:pb-12">
        {/* Top Online Training Announcement & Direct Teams Strip */}
        {EVENT_DATA.training.dates && (
          <div
            aria-label="Çevrim içi eğitim duyurusu"
            className="mb-6 sm:mb-8 pixel-box bg-[#FFF1C1] px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 sm:gap-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 min-w-0">
              <span className="font-hud text-[10px] bg-[#256829] text-white px-2.5 py-1.5 border-2 border-[#141426] self-start sm:self-center whitespace-nowrap shrink-0">
                ÇEVRİM İÇİ EĞİTİM
              </span>
              <p className="font-body text-xs sm:text-sm text-[#141426] leading-snug">
                <strong className="font-bold tabular-nums">
                  {EVENT_DATA.training.dates}
                  {EVENT_DATA.training.hours ? ` · ${EVENT_DATA.training.hours}` : ''}
                </strong>{' '}
                <span className="text-[#393B57]">
                  ({EVENT_DATA.training.platform ?? 'Çevrim İçi'} · {EVENT_DATA.training.eligibility})
                </span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {EVENT_DATA.training.meetingUrl && (
                <a
                  href={EVENT_DATA.training.meetingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pixel-btn bg-[#256829] hover:bg-[#2E7D32] text-white text-xs sm:text-sm whitespace-nowrap shrink-0"
                >
                  TEAMS İLE KATIL
                </a>
              )}
              <a
                href="#training"
                className="inline-flex items-center justify-center min-h-[44px] px-3 font-pixel text-xs sm:text-sm font-bold text-[#141426] bg-white border-2 border-[#141426] hover:bg-[#E8F1FF] whitespace-nowrap shrink-0"
              >
                QR KOD &amp; DETAY
              </a>
            </div>
          </div>
        )}

        {/* Main Two-Column Hero Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Content Column */}
          <div className="lg:col-span-7">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              {EVENT_DATA.eventLogoPath && (
                <img
                  src={EVENT_DATA.eventLogoPath}
                  alt={EVENT_DATA.eventName}
                  referrerPolicy="no-referrer"
                  className="w-48 sm:w-56 md:w-64 h-auto object-contain shrink-0 drop-shadow-[4px_4px_0_rgba(20,20,38,0.45)]"
                />
              )}
              <div>
                <p className="font-hud text-[10px] sm:text-xs text-[#141426] bg-[#FFD34E] inline-block px-3 py-1.5 border-4 border-[#141426] shadow-[3px_3px_0_#141426]">
                  {EVENT_DATA.conceptTitle} · {EVENT_DATA.camp.dateRangeText.toUpperCase()}
                </p>
                <h1
                  id="hero-heading"
                  tabIndex={-1}
                  className="mt-3 font-pixel text-3xl sm:text-5xl lg:text-6xl font-bold leading-[1.08] text-white drop-shadow-[4px_4px_0_#141426] [text-wrap:balance] outline-none"
                >
                  {EVENT_DATA.shortTitle}
                  <span className="block text-[#FFD34E] text-xl sm:text-3xl lg:text-4xl mt-1.5">
                    {EVENT_DATA.slogan}
                  </span>
                </h1>
              </div>
            </div>

            <p className="mt-5 max-w-2xl bg-[#FFF1C1] p-4 sm:p-5 pixel-box font-body text-sm sm:text-base leading-relaxed text-[#141426]">
              <strong className="font-bold">{EVENT_DATA.creativeLine}</strong>{' '}
              {EVENT_DATA.promoSummary}
            </p>

            {/* First-screen visible advisor application statement (single source EVENT_DATA) */}
            <p className="mt-4 bg-[#141426] text-[#FFF1C1] px-4 py-3 border-4 border-[#FFD34E] font-body text-xs sm:text-sm font-semibold">
              {EVENT_DATA.application.officialStatement}
            </p>

            {/* Action Buttons */}
            <div className="mt-6 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
              <a href="#world-map" className="pixel-btn pixel-btn-gold text-sm sm:text-base w-full sm:w-auto">
                ETKİNLİĞİ KEŞFET
              </a>
              <a href="#play" className="pixel-btn pixel-btn-brick text-sm sm:text-base w-full sm:w-auto">
                OYUNU OYNA
              </a>
              <a
                href="#muracaat"
                className="inline-flex items-center justify-center min-h-[44px] px-3 font-pixel text-sm sm:text-base font-bold text-[#141426] bg-[#FFF1C1] border-2 border-[#141426] hover:bg-white underline underline-offset-4 w-full sm:w-auto"
              >
                NASIL MÜRACAAT EDERİM?
              </a>
            </div>
          </div>

          {/* Right Interactive Character & Question Block Scene */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="w-full max-w-md pixel-box bg-[#3F63D6] p-5 relative overflow-hidden">
              <div className="flex items-center justify-between text-[10px] font-hud text-[#FFF1C1] mb-3">
                <span>ETKİLEŞİMLİ BLOK</span>
                <span className="tabular-nums">VURUŞ: {hitCount}</span>
              </div>

              {/* Mini Playable-Feel Overworld Stage */}
              <button
                type="button"
                onClick={handleQuestionHit}
                aria-label="Karakteri zıplatıp soru bloğuna vur ve etkinlik ipucu gör"
                className="group relative w-full h-56 bg-[#6488FF] border-4 border-[#141426] overflow-hidden cursor-pointer flex flex-col items-center justify-end p-0 text-left"
              >
                {/* Popping Coin or Pixel Mushroom emerging from top of ? block */}
                {popId > 0 && (
                  <div
                    key={popId}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-[54px] left-1/2 -translate-x-1/2 z-20 animate-reward-pop flex flex-col items-center"
                  >
                    {popKind === 'mushroom' ? (
                      <svg
                        viewBox="0 0 12 12"
                        shapeRendering="crispEdges"
                        className="w-8 h-8 pixelated"
                      >
                        <rect x="3" y="1" width="6" height="2" fill="#E53935" />
                        <rect x="1" y="3" width="10" height="4" fill="#E53935" />
                        <rect x="2" y="3" width="2" height="2" fill="#FFF1C1" />
                        <rect x="8" y="3" width="2" height="2" fill="#FFF1C1" />
                        <rect x="5" y="4" width="2" height="2" fill="#FFD34E" />
                        <rect x="3" y="7" width="6" height="4" fill="#FFF1C1" />
                        <rect x="4" y="8" width="1" height="2" fill="#141426" />
                        <rect x="7" y="8" width="1" height="2" fill="#141426" />
                      </svg>
                    ) : (
                      <PixelIcon kind="coin" className="w-7 h-7" />
                    )}
                    <span className="font-hud text-[8px] text-[#FFD34E] drop-shadow-[1px_1px_0_#141426]">
                      {popKind === 'mushroom' ? 'POWER UP!' : '+10'}
                    </span>
                  </div>
                )}

                {/* Question Block positioned directly at head-bonk height above character */}
                <div
                  className={`relative z-10 mb-7 transition-transform ${
                    blockImpact ? 'animate-block-bump' : ''
                  }`}
                >
                  <PixelQuestionBlock used={false} className="w-16 h-16" />
                  {/* Impact spark pixels under block right on bonk */}
                  {blockImpact && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-2 left-1/2 -translate-x-1/2 flex gap-3"
                    >
                      <span className="w-2 h-2 bg-[#FFF1C1] block" />
                      <span className="w-2 h-2 bg-[#FFD34E] block" />
                      <span className="w-2 h-2 bg-[#FFF1C1] block" />
                    </div>
                  )}
                </div>

                {/* Developer Sprite standing right underneath the ? block */}
                <div
                  className={`relative z-10 -mb-0.5 ${jumping ? 'animate-hero-bonk' : ''}`}
                >
                  <DeveloperSprite
                    pose={jumping ? 'jump' : 'idle'}
                    className="w-16 h-16"
                  />
                </div>

                {/* Brick Ground Floor */}
                <div className="tile-grass-top w-full shrink-0" aria-hidden="true" />
                <div className="tile-brick-ground h-6 w-full shrink-0" aria-hidden="true" />
              </button>

              <p className="mt-2.5 text-center font-pixel text-xs font-bold text-[#FFD34E]">
                SAHNEYE TIKLA · KARAKTER ZIPLASIN VE BLOKA VURSUN
              </p>

              {/* Dynamic Tip Bubble */}
              <div
                aria-live="polite"
                className="mt-3 min-h-[68px] bg-[#141426] border-2 border-[#FFF1C1] p-3 font-body text-xs leading-relaxed text-[#FFF1C1]"
              >
                {activeTip ? (
                  <>
                    <span className="font-pixel text-[#FFD34E] mr-2">
                      İPUCU #{((hitCount - 1) % BLOCK_TIPS.length) + 1}:
                    </span>
                    {activeTip}
                  </>
                ) : (
                  'Soru bloğuna tıklayarak karakteri zıplat ve GençTEK Konya Game Jam 2026 bilgi kartlarını aç.'
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Verified 4-Column Event Data Strip (Full width below hero split) */}
        <div
          aria-label="Doğrulanmış etkinlik özeti"
          className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <div className="pixel-box bg-[#FFF1C1] p-4">
            <p className="font-hud text-[10px] text-[#B94C20]">KAMP TARİHİ</p>
            <p className="mt-1.5 font-pixel text-xl font-bold text-[#141426] tabular-nums">
              {EVENT_DATA.camp.dateRangeText}
            </p>
            <p className="mt-1 font-body text-xs text-[#393B57]">
              {EVENT_DATA.camp.daysOfWeek} ·{' '}
              <strong className="text-[#141426]">{dayCounter.label}</strong>
            </p>
            <p className="mt-1 font-body text-[11px] text-[#393B57]">
              {dayCounter.detail}
            </p>
          </div>

          <div className="pixel-box bg-[#FFF1C1] p-4">
            <p className="font-hud text-[10px] text-[#B94C20]">KAMP SÜRESİ</p>
            <p className="mt-1.5 font-pixel text-xl font-bold text-[#141426] tabular-nums">
              {EVENT_DATA.camp.durationText}
            </p>
            <p className="mt-1 font-body text-xs text-[#393B57]">
              {EVENT_DATA.camp.format}
            </p>
          </div>

          <div className="pixel-box bg-[#FFF1C1] p-4">
            <p className="font-hud text-[10px] text-[#B94C20]">KAMP KONTENJANI</p>
            <p className="mt-1.5 font-pixel text-xl font-bold text-[#141426] tabular-nums">
              {EVENT_DATA.camp.quotaText}
            </p>
            <p className="mt-1 font-body text-xs text-[#393B57]">
              {EVENT_DATA.camp.venueShort}
            </p>
          </div>

          <div className="pixel-box bg-[#FFF1C1] p-4">
            <p className="font-hud text-[10px] text-[#256829]">ÇEVRİM İÇİ EĞİTİM</p>
            <p className="mt-1.5 font-pixel text-xl font-bold text-[#141426] tabular-nums">
              {EVENT_DATA.training.dates ? '9–13 Aralık 2026' : 'Herkese Açık'}
            </p>
            <p className="mt-1 font-body text-xs text-[#393B57] tabular-nums">
              {EVENT_DATA.training.hours && EVENT_DATA.training.platform
                ? `${EVENT_DATA.training.hours} · ${EVENT_DATA.training.platform}`
                : `${EVENT_DATA.training.eligibility} · ${EVENT_DATA.training.quotaLabel}`}
            </p>
            <p className="mt-1 font-body text-[11px] text-[#393B57]">
              Herkese açık ·{' '}
              <a
                href="#training"
                className="font-semibold text-[#256829] underline underline-offset-2 hover:text-[#141426]"
              >
                Katılım ve QR
              </a>
            </p>
          </div>
        </div>
      </div>

      {/* Parallax Layer 2 & 3: Green Hills, Pipe Sprout, Roaming Sprites & Brick Ground */}
      <div className="relative w-full pt-6">
        <div className="section-container relative flex items-end justify-between pointer-events-none" aria-hidden="true">
          <div className="h-8 w-32 sm:w-36 bg-[#43A047] border-4 border-b-0 border-[#141426]" />
          <div className="h-12 w-40 sm:w-48 bg-[#2E7D32] border-4 border-b-0 border-[#141426]" />
          <div className="hidden sm:flex items-end gap-4">
            <div className="relative pt-5">
              <div className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-8 h-8 overflow-hidden">
                <div className="animate-pipe-peek">
                  <PixelPipeSprout className="w-8 h-8" />
                </div>
              </div>
              <PixelPipe className="w-12 h-14 relative z-10" />
            </div>
            <div className="h-7 w-24 bg-[#43A047] border-4 border-b-0 border-[#141426]" />
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-[52px] z-20">
          <RoamingParade preset="hero" />
        </div>
        <div className="tile-grass-top w-full" aria-hidden="true" />
        <div className="tile-brick-ground h-10 w-full" aria-hidden="true" />
      </div>
    </section>
  );
}
