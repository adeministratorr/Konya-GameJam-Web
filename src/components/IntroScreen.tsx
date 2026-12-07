import React, { useEffect, useRef, useState } from 'react';
import { EVENT_DATA } from '../data/event';
import { retroAudio } from '../game/audio';
import {
  CartridgeIcon,
  DeveloperSprite,
  PixelCloud,
  PixelIcon,
  PixelPipe,
} from './PixelArt';

interface IntroScreenProps {
  visible: boolean;
  muted: boolean;
  onToggleMute: () => void;
  onComplete: () => void;
}

export function IntroScreen({
  visible,
  muted,
  onToggleMute,
  onComplete,
}: IntroScreenProps) {
  const [phase, setPhase] = useState<'boot' | 'ready' | 'starting'>('boot');
  const startedRef = useRef(false);
  const startBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!visible) return;
    startedRef.current = false;
    setPhase('boot');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const bootTimer = window.setTimeout(
      () => {
        setPhase('ready');
        startBtnRef.current?.focus();
      },
      reduced ? 60 : 280
    );
    return () => window.clearTimeout(bootTimer);
  }, [visible]);

  const triggerStart = (skipAudio = false) => {
    if (startedRef.current) return;
    startedRef.current = true;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!skipAudio) {
      retroAudio.unlock();
      if (!muted) {
        retroAudio.playSfx('start');
        window.setTimeout(() => retroAudio.playSfx('jump'), 180);
      }
    }

    setPhase('starting');

    window.setTimeout(
      () => {
        onComplete();
      },
      reduced ? 120 : 880
    );
  };

  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (startedRef.current) return;
      if (e.code === 'KeyP' || e.code === 'Enter') {
        const active = document.activeElement as HTMLElement | null;
        if (e.code === 'Enter' && active?.dataset?.introAction === 'secondary') {
          return;
        }
        e.preventDefault();
        triggerStart(false);
      } else if (e.code === 'Escape') {
        e.preventDefault();
        triggerStart(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [visible, muted]);

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="GençTEK Konya Game Jam 2026 açılış ekranı"
      className={`fixed inset-0 z-[100] flex flex-col justify-between overflow-y-auto overflow-x-hidden bg-[#141426] ${
        phase === 'starting' ? 'animate-pixel-wipe' : ''
      }`}
    >
      {/* Active retro overworld canvas inside CRT frame */}
      <div
        onClick={() => triggerStart(false)}
        className={`relative flex min-h-[100dvh] flex-1 flex-col justify-between bg-[#6488FF] text-white cursor-pointer ${
          phase === 'boot' ? 'animate-crt-open' : ''
        }`}
      >
        {/* Top NES Static HUD */}
        <div className="w-full bg-[#141426]/95 border-b-4 border-[#141426] px-3 py-2.5 sm:px-8 sm:py-3">
          <div className="mx-auto grid max-w-5xl grid-cols-4 gap-2 text-[9px] sm:text-xs font-hud tracking-wider text-[#FFF1C1]">
            <div>
              <span className="block text-[#89A7FF]">GENÇTEK</span>
              <span className="text-white">KONYA</span>
            </div>
            <div>
              <span className="block text-[#89A7FF]">WORLD</span>
              <span className="text-[#FFD34E]">1-1</span>
            </div>
            <div>
              <span className="block text-[#89A7FF]">JAM</span>
              <span className="text-white">48H</span>
            </div>
            <div className="text-right">
              <span className="block text-[#89A7FF]">TARİH</span>
              <span className="text-white">DEC 2026</span>
            </div>
          </div>
        </div>

        {/* Floating Pixel Clouds */}
        <div className="pointer-events-none absolute inset-x-0 top-14 sm:top-20 overflow-hidden" aria-hidden="true">
          <div className="mx-auto flex max-w-5xl justify-between px-4 sm:px-10 opacity-90">
            <PixelCloud className="w-16 h-8 sm:w-28 sm:h-14 animate-cloud-drift" />
            <PixelCloud className="w-14 h-7 sm:w-24 sm:h-12 mt-4 animate-cloud-drift" />
            <PixelCloud className="hidden sm:block w-24 h-12 animate-cloud-drift" />
          </div>
        </div>

        {/* Center Logo & Title Plaque */}
        <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-4 sm:py-6 text-center">
          {EVENT_DATA.eventLogoPath && (
            <img
              src={EVENT_DATA.eventLogoPath}
              alt={EVENT_DATA.eventName}
              referrerPolicy="no-referrer"
              className="w-56 sm:w-72 md:w-80 h-auto object-contain mb-3 drop-shadow-[4px_4px_0_rgba(20,20,38,0.45)]"
            />
          )}

          <div className="pixel-box w-full max-w-xl bg-[#B94C20] px-5 py-6 sm:px-8 sm:py-7">
            <p className="font-hud text-[10px] sm:text-xs text-[#FFF1C1] tracking-widest mb-2">
              WORLD 1-1 — KONYA
            </p>
            <h1 className="font-pixel text-3xl sm:text-5xl md:text-6xl font-bold leading-tight text-[#FFF1C1] drop-shadow-[4px_4px_0_#141426]">
              GENÇTEK KONYA
              <span className="block text-[#FFD34E] mt-1">GAME JAM 2026</span>
            </h1>
            <p className="mt-3 inline-block bg-[#141426] px-3 py-1 font-hud text-[10px] sm:text-xs text-[#FFD34E]">
              18–20 ARALIK 2026
            </p>
          </div>

          {/* Primary Start Action */}
          <div className="mt-4 sm:mt-5 flex flex-col items-center gap-2.5 w-full max-w-sm">
            <button
              ref={startBtnRef}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                triggerStart(false);
              }}
              className="pixel-btn pixel-btn-gold text-sm sm:text-base px-6 py-3 w-full sm:w-auto"
            >
              <span className={phase === 'ready' ? 'animate-blink-prompt' : ''}>
                ▶ PRESS P TO START
              </span>
            </button>
            <p className="font-body text-xs font-semibold text-[#141426] bg-[#FFF1C1]/95 px-3 py-1 border-2 border-[#141426]">
              P tuşuna bas veya ekrana dokun
            </p>
          </div>

          {/* Accessible Pre-Start Controls */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="mt-4 flex flex-wrap items-center justify-center gap-2.5 w-full max-w-sm"
          >
            <button
              type="button"
              data-intro-action="secondary"
              onClick={onToggleMute}
              className="pixel-btn pixel-btn-cream text-xs flex-1 sm:flex-none"
              aria-pressed={muted}
            >
              <PixelIcon kind={muted ? 'soundOff' : 'soundOn'} className="w-4 h-4" />
              <span>{muted ? 'Sesi Aç' : 'Sesi Kapat'}</span>
            </button>
            <button
              type="button"
              data-intro-action="secondary"
              onClick={() => triggerStart(true)}
              className="pixel-btn pixel-btn-night text-xs flex-1 sm:flex-none"
            >
              Doğrudan Geç
            </button>
          </div>
        </div>

        {/* Bottom Overworld Ground & Character Scene */}
        <div className="relative w-full pt-12">
          {/* Green Hills */}
          <div className="pointer-events-none absolute inset-x-0 bottom-12 flex justify-between px-6 sm:px-16" aria-hidden="true">
            <div className="h-12 w-28 sm:h-16 sm:w-44 bg-[#43A047] border-4 border-b-0 border-[#141426]" />
            <div className="h-8 w-24 sm:h-12 sm:w-36 bg-[#2E7D32] border-4 border-b-0 border-[#141426]" />
          </div>

          {/* Character + Empty Cartridge + Pipe */}
          <div className="relative z-10 mx-auto flex max-w-4xl items-end justify-between px-6 sm:px-14">
            <div className="flex items-end gap-3 sm:gap-5">
              <div className={phase === 'starting' ? 'animate-hero-jump' : ''}>
                <DeveloperSprite
                  pose={phase === 'starting' ? 'jump' : 'idle'}
                  className="w-16 h-16 sm:w-20 sm:h-20"
                />
              </div>
              <div
                className={`mb-2 flex items-center gap-2 bg-[#141426] px-2.5 py-1.5 border-2 border-[#FFF1C1] transition-transform duration-300 ${
                  phase === 'starting' ? 'translate-x-4 -translate-y-4' : ''
                }`}
              >
                <CartridgeIcon stage={phase === 'starting' ? 1 : 0} className="w-7 h-7" />
                <span className="font-hud text-[9px] text-[#FFF1C1]">
                  {phase === 'starting' ? 'LOADING...' : 'EMPTY CART'}
                </span>
              </div>
            </div>
            <PixelPipe className="w-14 h-16 sm:w-20 sm:h-24" />
          </div>

          {/* Brick Ground */}
          <div className="tile-grass-top w-full" aria-hidden="true" />
          <div className="tile-brick-ground h-12 sm:h-14 w-full" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
