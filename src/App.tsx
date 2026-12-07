import React, { useEffect, useState } from 'react';
import { ApplicationInfo } from './components/ApplicationInfo';
import { EventHero } from './components/EventHero';
import { FAQ } from './components/FAQ';
import { Footer } from './components/Footer';
import { GameSection } from './components/GameSection';
import { Hud, ScrollWorldStage } from './components/Hud';
import { IntroScreen } from './components/IntroScreen';
import { JamWorld } from './components/JamWorld';
import { NextWorld } from './components/NextWorld';
import { Partners } from './components/Partners';
import { TrainingWorld } from './components/TrainingWorld';
import { WorldMap } from './components/WorldMap';
import { AudioSettings, retroAudio } from './game/audio';

const INTRO_SEEN_SESSION_KEY = 'genctek_gj26_intro_seen_v1';
const CRT_PREF_KEY = 'genctek_gj26_crt_v1';

function shouldShowIntroInitially(): boolean {
  if (typeof window === 'undefined') return false;
  // Direct URL hash deep-link skips intro automatically
  if (window.location.hash && window.location.hash.length > 1) {
    return false;
  }
  try {
    return sessionStorage.getItem(INTRO_SEEN_SESSION_KEY) !== '1';
  } catch {
    return true;
  }
}

function loadInitialCrtPref(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const saved = localStorage.getItem(CRT_PREF_KEY);
    if (saved === '0') return false;
    if (saved === '1') return true;
  } catch {
    // Ignore storage errors
  }
  return true; // Default subtle CRT scanlines per user preference (auto-disabled under reduced-motion)
}

export default function App() {
  const [showIntro, setShowIntro] = useState<boolean>(() => shouldShowIntroInitially());
  const [crtEnabled, setCrtEnabled] = useState<boolean>(() => loadInitialCrtPref());
  const [audio, setAudio] = useState<AudioSettings>(() => retroAudio.getSettings());
  const [activeStage, setActiveStage] = useState<ScrollWorldStage>('training');
  const [cartridgeStage, setCartridgeStage] = useState<0 | 1 | 2 | 3>(0);

  useEffect(() => {
    return retroAudio.subscribe((next) => setAudio(next));
  }, []);

  useEffect(() => {
    retroAudio.setIntroSuspended(showIntro);
  }, [showIntro]);

  // Track active scroll section for HUD world progression & cartridge evolution
  useEffect(() => {
    const sectionMap: { id: string; stage: ScrollWorldStage; cart: 0 | 1 | 2 | 3 }[] = [
      { id: 'etkinlik', stage: 'training', cart: 0 },
      { id: 'training', stage: 'training', cart: 1 },
      { id: 'game-jam', stage: 'game-jam', cart: 2 },
      { id: 'play', stage: 'play', cart: 2 },
      { id: 'next-world', stage: 'next-world', cart: 3 },
      { id: 'muracaat', stage: 'next-world', cart: 3 },
    ];

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const match = sectionMap.find((s) => s.id === entry.target.id);
            if (match) {
              setActiveStage(match.stage);
              setCartridgeStage(match.cart);
            }
          }
        }
      },
      { rootMargin: '-30% 0px -50% 0px', threshold: 0.05 }
    );

    for (const item of sectionMap) {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  const handleIntroComplete = () => {
    try {
      sessionStorage.setItem(INTRO_SEEN_SESSION_KEY, '1');
    } catch {
      // Ignore storage errors
    }
    setShowIntro(false);
    window.requestAnimationFrame(() => {
      const heading = document.getElementById('hero-heading');
      heading?.focus();
    });
  };

  // Focus hash target on direct deep-link arrival
  useEffect(() => {
    if (showIntro) return;
    const hash = window.location.hash;
    if (!hash || hash.length <= 1) return;
    const target = document.getElementById(hash.slice(1));
    if (target) {
      if (!target.hasAttribute('tabindex')) {
        target.setAttribute('tabindex', '-1');
      }
      target.focus({ preventScroll: false });
    }
  }, [showIntro]);

  const handleReplayIntro = () => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setShowIntro(true);
  };

  const handleToggleCrt = () => {
    setCrtEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(CRT_PREF_KEY, next ? '1' : '0');
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#141426] text-[#141426]">
      {/* Subtle toggleable CRT scanlines overlay (disabled automatically under prefers-reduced-motion) */}
      {crtEnabled && <div className="crt-overlay" aria-hidden="true" />}

      {/* First-visit NES Title Screen (main content remains mounted in DOM for SEO & screen readers) */}
      <IntroScreen
        visible={showIntro}
        muted={audio.muted}
        onSetMuted={(muted) => retroAudio.setMuted(muted)}
        onComplete={handleIntroComplete}
      />

      <div
        className="flex flex-1 flex-col"
        aria-hidden={showIntro || undefined}
        {...(showIntro ? { inert: true } : {})}
      >
        <a href="#main-content" className="skip-link">
          Ana içeriğe geç
        </a>

        <Hud
          activeStage={activeStage}
          cartridgeStage={cartridgeStage}
          audio={audio}
          crtEnabled={crtEnabled}
          onToggleMute={() => retroAudio.toggleMute()}
          onMusicVolume={(v) => retroAudio.setMusicVolume(v)}
          onSfxVolume={(v) => retroAudio.setSfxVolume(v)}
          onToggleCrt={handleToggleCrt}
          onReplayIntro={handleReplayIntro}
        />

        <main id="main-content" className="flex-1">
          <EventHero />
          <WorldMap />
          <TrainingWorld />
          <JamWorld />
          <GameSection audio={audio} onToggleMute={() => retroAudio.toggleMute()} />
          <NextWorld />
          <ApplicationInfo />
          <Partners />
          <FAQ />
        </main>

        <Footer
          audio={audio}
          onToggleMute={() => retroAudio.toggleMute()}
          onReplayIntro={handleReplayIntro}
        />
      </div>
    </div>
  );
}
