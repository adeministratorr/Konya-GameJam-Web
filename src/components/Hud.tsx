import React, { useState } from 'react';
import { EVENT_DATA } from '../data/event';
import { AudioSettings } from '../game/audio';
import { CartridgeIcon, PixelIcon } from './PixelArt';

export type ScrollWorldStage = 'training' | 'game-jam' | 'play' | 'next-world';

interface HudProps {
  activeStage: ScrollWorldStage;
  cartridgeStage: 0 | 1 | 2 | 3;
  audio: AudioSettings;
  crtEnabled: boolean;
  onToggleMute: () => void;
  onMusicVolume: (val: number) => void;
  onSfxVolume: (val: number) => void;
  onToggleCrt: () => void;
  onReplayIntro: () => void;
}

const NAV_LINKS = [
  { label: 'Etkinlik', href: '#etkinlik' },
  { label: 'Eğitim', href: '#training' },
  { label: 'Game Jam', href: '#game-jam' },
  { label: 'Mini Oyun', href: '#play' },
  { label: 'Paydaşlar', href: '#paydaslar' },
  { label: 'Müracaat', href: '#muracaat' },
  { label: 'SSS', href: '#sss' },
];

const WORLD_STEPS: { id: ScrollWorldStage; label: string; href: string }[] = [
  { id: 'training', label: 'TRAINING', href: '#training' },
  { id: 'game-jam', label: 'GAME JAM', href: '#game-jam' },
  { id: 'play', label: 'PLAY', href: '#play' },
  { id: 'next-world', label: 'NEXT WORLD', href: '#next-world' },
];

export function Hud({
  activeStage,
  cartridgeStage,
  audio,
  crtEnabled,
  onToggleMute,
  onMusicVolume,
  onSfxVolume,
  onToggleCrt,
  onReplayIntro,
}: HudProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  React.useEffect(() => {
    if (!mobileMenuOpen && !settingsOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setSettingsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen, settingsOpen]);

  return (
    <header className="sticky top-0 z-50 w-full bg-[#141426] text-[#FFF1C1] border-b-4 border-[#090914]">
      {/* Row 1: Compact Single-Row Mobile & Desktop Header */}
      <div className="section-container flex items-center justify-between gap-2 py-2 sm:py-2.5">
        <a
          href="#etkinlik"
          className="flex items-center gap-2.5 text-white no-underline whitespace-nowrap shrink-0 min-w-0"
        >
          {EVENT_DATA.eventLogoPath ? (
            <img
              src={EVENT_DATA.eventLogoPath}
              alt="Konya Game Jam"
              referrerPolicy="no-referrer"
              className="h-10 sm:h-12 w-auto object-contain shrink-0"
            />
          ) : (
            <CartridgeIcon stage={cartridgeStage} className="w-8 h-8 shrink-0" />
          )}
          <span className="font-pixel text-lg sm:text-2xl font-bold tracking-wide text-[#FFD34E] truncate">
            GENÇTEK KONYA
          </span>
        </a>

        {/* Desktop Nav Links */}
        <nav aria-label="Ana gezinme" className="hidden lg:flex items-center gap-5">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="font-body text-xs font-semibold text-[#FFF1C1] hover:text-[#FFD34E] underline-offset-4 hover:underline whitespace-nowrap shrink-0 py-1"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right Audio & Settings Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={audio.muted ? 'Sesi aç' : 'Sesi kapat'}
            aria-pressed={audio.muted}
            className="inline-flex items-center justify-center gap-1.5 min-w-[42px] min-h-[40px] px-2 sm:px-2.5 py-1.5 border-2 border-[#FFF1C1] bg-[#1E1E38] text-[#FFF1C1] hover:bg-[#243F89] font-pixel text-xs cursor-pointer whitespace-nowrap"
          >
            <PixelIcon kind={audio.muted ? 'soundOff' : 'soundOn'} className="w-4 h-4" />
            <span className="hidden sm:inline">{audio.muted ? 'SESSİZ' : 'SES AÇIK'}</span>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setSettingsOpen((prev) => !prev)}
              aria-expanded={settingsOpen}
              aria-label="Ses, CRT ve açılış ayarları"
              className="inline-flex items-center justify-center gap-1.5 min-w-[42px] min-h-[40px] px-2 sm:px-2.5 py-1.5 border-2 border-[#FFD34E] bg-[#1E1E38] text-[#FFD34E] hover:bg-[#243F89] font-pixel text-xs cursor-pointer whitespace-nowrap"
            >
              <PixelIcon kind="crt" className="w-4 h-4" />
              <span className="hidden md:inline">AYAR</span>
            </button>

            {settingsOpen && (
              <section
                aria-label="Ses ve görünüm ayarları"
                className="absolute right-0 mt-2 w-64 max-w-[calc(100vw-24px)] pixel-box-light bg-[#141426] p-4 text-left z-50"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="font-pixel text-sm font-bold text-[#FFD34E]">
                    SES & EKRAN
                  </span>
                  <button
                    type="button"
                    onClick={() => setSettingsOpen(false)}
                    className="text-xs font-body text-[#FFF1C1] hover:text-[#FFD34E] px-2 py-1 border border-[#FFF1C1]/40 cursor-pointer"
                  >
                    Kapat
                  </button>
                </div>

                <div className="space-y-3 text-xs font-body">
                  <div>
                    <label htmlFor="hud-music-vol" className="flex justify-between mb-1">
                      <span>Müzik Düzeyi</span>
                      <span className="tabular-nums">{Math.round(audio.musicVolume * 100)}%</span>
                    </label>
                    <input
                      id="hud-music-vol"
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(audio.musicVolume * 100)}
                      onChange={(e) => onMusicVolume(Number(e.target.value) / 100)}
                      className="w-full accent-[#FFD34E]"
                    />
                  </div>

                  <div>
                    <label htmlFor="hud-sfx-vol" className="flex justify-between mb-1">
                      <span>Efekt Düzeyi</span>
                      <span className="tabular-nums">{Math.round(audio.sfxVolume * 100)}%</span>
                    </label>
                    <input
                      id="hud-sfx-vol"
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(audio.sfxVolume * 100)}
                      onChange={(e) => onSfxVolume(Number(e.target.value) / 100)}
                      className="w-full accent-[#43A047]"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#FFF1C1]/20">
                    <span>Hafif CRT Çizgileri</span>
                    <button
                      type="button"
                      onClick={onToggleCrt}
                      aria-pressed={crtEnabled}
                      className="px-2.5 py-1 border-2 border-[#FFF1C1] bg-[#243F89] text-white font-pixel text-xs cursor-pointer"
                    >
                      {crtEnabled ? 'AÇIK' : 'KAPALI'}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSettingsOpen(false);
                      onReplayIntro();
                    }}
                    className="w-full mt-2 px-3 py-2 border-2 border-[#FFD34E] bg-[#B94C20] text-white font-pixel text-xs cursor-pointer hover:bg-[#cc5828]"
                  >
                    Açılışı Tekrar Oynat
                  </button>
                </div>
              </section>
            )}
          </div>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label="Menüyü aç veya kapat"
            className="lg:hidden inline-flex items-center justify-center min-w-[44px] min-h-[40px] px-2.5 border-2 border-[#FFF1C1] bg-[#243F89] text-white font-pixel text-xs cursor-pointer"
          >
            {mobileMenuOpen ? 'KAPAT' : 'MENÜ'}
          </button>
        </div>
      </div>

      {/* Row 2: Compact Scroll World Progress Strip (Tablet/Desktop) */}
      <div className="hidden sm:block bg-[#1E1E38] border-t-2 border-[#090914]">
        <div className="section-container flex items-center justify-between py-1.5 text-[10px] font-hud">
          <div className="flex items-center gap-2 overflow-x-auto">
            {WORLD_STEPS.map((step, index) => {
              const isActive = step.id === activeStage;
              return (
                <React.Fragment key={step.id}>
                  <a
                    href={step.href}
                    aria-current={isActive ? 'location' : undefined}
                    className={`px-2 py-0.5 no-underline whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-[#FFD34E] text-[#141426]'
                        : 'text-[#FFF1C1]/80 hover:text-white'
                    }`}
                  >
                    {step.label}
                  </a>
                  {index < WORLD_STEPS.length - 1 && (
                    <span className="text-[#89A7FF]" aria-hidden="true">
                      →
                    </span>
                  )}
                </React.Fragment>
              );
            })}
          </div>
          <span className="hidden md:inline-flex items-center gap-1.5 text-[#89A7FF] whitespace-nowrap">
            <CartridgeIcon stage={cartridgeStage} className="w-4 h-4" />
            <span>KARTUŞ: {cartridgeStage}/3</span>
          </span>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobil gezinme"
          className="lg:hidden bg-[#1E1E38] border-t-4 border-[#090914] px-4 py-4 max-h-[80dvh] overflow-y-auto"
        >
          {/* Mobile World Progress Indicator */}
          <div className="mb-3 pb-3 border-b border-[#FFF1C1]/20 flex items-center justify-between gap-2 text-[10px] font-hud">
            <div className="flex flex-wrap items-center gap-1.5">
              {WORLD_STEPS.map((step) => (
                <a
                  key={step.id}
                  href={step.href}
                  aria-current={step.id === activeStage ? 'location' : undefined}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-2 py-1 no-underline ${
                    step.id === activeStage
                      ? 'bg-[#FFD34E] text-[#141426]'
                      : 'bg-[#141426] text-[#FFF1C1]/80'
                  }`}
                >
                  {step.label}
                </a>
              ))}
            </div>
            <CartridgeIcon stage={cartridgeStage} className="w-6 h-6 shrink-0" />
          </div>

          <div className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center min-h-[44px] px-3 py-2 border-2 border-[#FFF1C1]/30 bg-[#141426] font-pixel text-sm text-[#FFF1C1] hover:border-[#FFD34E] hover:text-[#FFD34E] no-underline"
              >
                {link.label}
              </a>
            ))}
          </div>
          <div className="mt-3 pt-3 border-t border-[#FFF1C1]/20 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onReplayIntro();
              }}
              className="pixel-btn pixel-btn-brick text-xs w-full"
            >
              Açılışı Tekrar Oynat
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
