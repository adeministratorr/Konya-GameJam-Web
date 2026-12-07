import React, { useEffect, useRef, useState } from 'react';
import { AudioSettings } from '../game/audio';
import { GameJamQuestEngine } from '../game/engine';
import { VirtualControl } from '../game/input';
import { VIEW_HEIGHT, VIEW_WIDTH } from '../game/levels';
import { HudSnapshot } from '../game/questState';
import { CartridgeIcon, PixelIcon } from './PixelArt';

interface BonusGameProps {
  audio: AudioSettings;
  onToggleMute: () => void;
}

const INITIAL_HUD: HudSnapshot = {
  phase: 'TITLE',
  levelId: 'world_1_1',
  worldLabel: 'WORLD 1-1',
  worldSubtitle: 'LEARN THE GAME',
  jamHours: 0,
  modules: { idea: false, design: false, code: false, test: false },
  score: 0,
  highScore: 0,
  lives: 3,
  poweredUp: false,
  enemiesStomped: 0,
  elapsedSeconds: 0,
  selectedGoal: null,
  selectedTheme: null,
  npcsTalkedCount: 0,
  codeFragmentsCollected: 0,
  bridgeFixed: false,
  gateOpen: false,
  microStarsCollected: 0,
  microStarsTotal: 0,
  interactHint: null,
  statusBanner: null,
  dialog: null,
  transitionTitle: '',
  transitionSubtitle: '',
};

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function BonusGame({ audio, onToggleMute }: BonusGameProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const consoleRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dpadRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GameJamQuestEngine | null>(null);
  const expandedModeRef = useRef(false);
  const dpadPointerIdRef = useRef<number | null>(null);
  const jumpPointerIdRef = useRef<number | null>(null);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [consoleEngaged, setConsoleEngaged] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const [expandedMode, setExpandedMode] = useState(false);
  const [activeTouches, setActiveTouches] = useState<Record<VirtualControl, boolean>>({
    left: false,
    right: false,
    jump: false,
    interact: false,
  });

  useEffect(() => {
    expandedModeRef.current = expandedMode;
  }, [expandedMode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new GameJamQuestEngine(
      canvas,
      (snapshot) => {
        setHud(snapshot);
      },
      () => {
        setConsoleEngaged(false);
        setConfirmRestart(false);
        setExpandedMode(false);
        consoleRef.current?.blur();
      }
    );
    engineRef.current = engine;

    // Pause automatically when scrolled off screen — NEVER pause while in fullscreen handheld mode
    const observer = new IntersectionObserver(
      (entries) => {
        if (expandedModeRef.current) return;
        const entry = entries[0];
        if (entry && !entry.isIntersecting) {
          engine.pauseIfPlaying();
          engine.setEngaged(false);
          setConsoleEngaged(false);
        }
      },
      { threshold: 0.1 }
    );
    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      observer.disconnect();
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  // Lock background scroll cleanly when expanded mobile arcade mode is active
  useEffect(() => {
    if (!expandedMode) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [expandedMode]);

  // Intercept R key for confirmation dialog when console is engaged
  useEffect(() => {
    if (!consoleEngaged) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyR' && !e.repeat && hud.phase !== 'TITLE') {
        e.preventDefault();
        engineRef.current?.pauseIfPlaying();
        setConfirmRestart(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [consoleEngaged, hud.phase]);

  const focusConsoleDesktopOnly = () => {
    const isCoarseTouch =
      typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
    if (!isCoarseTouch) {
      consoleRef.current?.focus();
    }
  };

  const engageAndStart = () => {
    setConsoleEngaged(true);
    setConfirmRestart(false);
    engineRef.current?.setEngaged(true);
    engineRef.current?.startNewGame();
    focusConsoleDesktopOnly();
  };

  const startMobileFullscreen = () => {
    setExpandedMode(true);
    expandedModeRef.current = true;
    engageAndStart();
  };

  const handleTogglePause = () => {
    const engine = engineRef.current;
    if (!engine) return;
    if (hud.phase === 'TITLE') {
      engageAndStart();
    } else if (hud.phase === 'PAUSED') {
      setConsoleEngaged(true);
      engine.resume();
      focusConsoleDesktopOnly();
    } else if (hud.phase === 'PLAYING' || hud.phase === 'MICRO_GAME') {
      engine.pause();
    }
  };

  const handleExitConsole = () => {
    engineRef.current?.pauseIfPlaying();
    engineRef.current?.setEngaged(false);
    setConsoleEngaged(false);
    setConfirmRestart(false);
    setExpandedMode(false);
    expandedModeRef.current = false;
    consoleRef.current?.blur();
  };

  const updateTouchControl = (control: VirtualControl, active: boolean) => {
    setActiveTouches((prev) => (prev[control] === active ? prev : { ...prev, [control]: active }));
    engineRef.current?.setVirtualControl(control, active);
  };

  const ensureActiveForTouch = (): boolean => {
    if (hud.phase === 'TITLE') {
      engageAndStart();
      return false;
    }
    if (hud.phase === 'PAUSED') {
      setConsoleEngaged(true);
      engineRef.current?.resume();
    } else if (!consoleEngaged) {
      setConsoleEngaged(true);
      engineRef.current?.setEngaged(true);
    }
    return true;
  };

  // Unified slideable left/right D-pad tracked by exact pointerId for reliable multi-touch with Jump
  const applyDpadFromClientX = (clientX: number) => {
    const el = dpadRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const rel = (clientX - rect.left) / Math.max(1, rect.width);
    if (rel < 0.5) {
      updateTouchControl('left', true);
      updateTouchControl('right', false);
    } else {
      updateTouchControl('left', false);
      updateTouchControl('right', true);
    }
  };

  const releaseDpad = (pointerId?: number) => {
    if (pointerId !== undefined && dpadPointerIdRef.current !== null && pointerId !== dpadPointerIdRef.current) {
      return;
    }
    dpadPointerIdRef.current = null;
    updateTouchControl('left', false);
    updateTouchControl('right', false);
  };

  const handleDpadPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    dpadPointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Safe fallback
    }
    if (!ensureActiveForTouch()) return;
    applyDpadFromClientX(e.clientX);
  };

  const handleDpadPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dpadPointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    applyDpadFromClientX(e.clientX);
  };

  const bindActionTouch = (control: 'jump' | 'interact') => ({
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      if (control === 'jump') {
        jumpPointerIdRef.current = e.pointerId;
      }
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Fallback safely if pointer capture unavailable
      }
      if (!ensureActiveForTouch()) return;
      if (control === 'interact') {
        setActiveTouches((prev) => ({ ...prev, interact: true }));
        engineRef.current?.triggerInteract();
      } else {
        updateTouchControl(control, true);
      }
    },
    onPointerUp: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      if (control === 'interact') {
        setActiveTouches((prev) => ({ ...prev, interact: false }));
      } else {
        if (jumpPointerIdRef.current !== null && e.pointerId !== jumpPointerIdRef.current) return;
        jumpPointerIdRef.current = null;
        updateTouchControl(control, false);
      }
    },
    onPointerCancel: () => {
      if (control === 'interact') {
        setActiveTouches((prev) => ({ ...prev, interact: false }));
      } else {
        jumpPointerIdRef.current = null;
        updateTouchControl(control, false);
      }
    },
    onLostPointerCapture: () => {
      if (control === 'interact') {
        setActiveTouches((prev) => ({ ...prev, interact: false }));
      } else {
        jumpPointerIdRef.current = null;
        updateTouchControl(control, false);
      }
    },
  });

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (hud.phase === 'TITLE') {
      engageAndStart();
      return;
    }
    if (hud.phase === 'PAUSED') {
      setConsoleEngaged(true);
      engineRef.current?.resume();
      return;
    }
    if (hud.phase === 'PLAYING' || hud.phase === 'MICRO_GAME') {
      if (!consoleEngaged) {
        setConsoleEngaged(true);
        engineRef.current?.setEngaged(true);
      }
      // Touching directly on canvas interacts when standing near NPC/terminal, otherwise jumps!
      if (e.pointerType !== 'mouse') {
        e.preventDefault();
        if (hud.interactHint) {
          engineRef.current?.triggerInteract();
        } else {
          updateTouchControl('jump', true);
          window.setTimeout(() => updateTouchControl('jump', false), 180);
        }
      }
    }
  };

  const earnedCount =
    (hud.modules.idea ? 1 : 0) +
    (hud.modules.design ? 1 : 0) +
    (hud.modules.code ? 1 : 0) +
    (hud.modules.test ? 1 : 0);

  return (
    <section
      id="play"
      ref={sectionRef}
      aria-labelledby="game-section-heading"
      className="bg-[#141426] text-[#FFF1C1] py-12 sm:py-18 border-b-4 border-[#090914]"
    >
      <div className="section-container">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-5">
          <div>
            <p className="font-hud text-[10px] sm:text-[11px] bg-[#FFD34E] text-[#141426] inline-block px-3 py-1.5 border-2 border-[#FFF1C1]">
              PLAY · OYNANABİLİR 8-BİT MİNİ OYUN
            </p>
            <h2
              id="game-section-heading"
              className="mt-3 font-pixel text-2xl sm:text-4xl font-bold text-white [text-wrap:balance]"
            >
              GENÇTEK: GAME JAM QUEST
            </h2>
            <p className="font-hud text-[10px] sm:text-[11px] text-[#FFD34E] mt-1">
              THE 48-HOUR CHALLENGE
            </p>
          </div>
          <p className="font-body text-xs text-[#FFF1C1]/85 max-w-md leading-relaxed">
            Telefon veya bilgisayardan oyna! Düşmanların üstüne zıpla, <strong>Güç Mantarı</strong> ile büyü, <strong>FİKİR · TASARIM · KOD · TEST</strong> modüllerini topla ve kendi mikro oyununu oyna. İsteğe bağlıdır; kamp müracaatıyla ilişkili değildir.
          </p>
        </div>

        {/* Arcade Cabinet Container (Supports Mobile Full-Viewport Handheld Mode!) */}
        <div
          ref={consoleRef}
          tabIndex={0}
          onClick={() => {
            if (hud.phase === 'PLAYING' || hud.phase === 'MICRO_GAME') {
              setConsoleEngaged(true);
              engineRef.current?.setEngaged(true);
            }
          }}
          aria-label="GENÇTEK: GAME JAM QUEST oyun konsolu"
          className={`pixel-box-gold bg-[#1E1E38] outline-none ${
            expandedMode
              ? 'fixed inset-0 z-[95] h-[100dvh] overflow-y-auto p-2.5 sm:p-5 flex flex-col justify-between game-handheld-expanded'
              : 'p-2.5 sm:p-5'
          } ${consoleEngaged && !expandedMode ? 'ring-4 ring-[#6488FF]' : ''}`}
        >
          {/* Console Top Utility Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b-2 border-[#FFF1C1]/20">
            <div className="flex items-center gap-2 text-xs font-body min-w-0">
              <CartridgeIcon
                stage={earnedCount === 0 ? 0 : earnedCount === 1 ? 1 : earnedCount < 4 ? 2 : 3}
                className="w-7 h-7 shrink-0"
              />
              <div className="min-w-0">
                <span className="font-hud text-[9px] sm:text-[10px] text-[#FFD34E] block truncate">
                  {hud.worldLabel} — {hud.worldSubtitle}
                </span>
                <span className="text-[10px] sm:text-[11px] text-[#FFF1C1]/80 block truncate">
                  {consoleEngaged
                    ? 'Aktif · Dokunmatik pedler veya klavye ile oyna'
                    : 'Başlat düğmesine dokun'}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={onToggleMute}
                aria-pressed={audio.muted}
                aria-label={audio.muted ? 'Oyun sesini aç' : 'Oyun sesini kapat'}
                className="px-2.5 py-1.5 min-h-[40px] border-2 border-[#FFF1C1] bg-[#141426] text-[#FFF1C1] hover:bg-[#243F89] font-pixel text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <PixelIcon kind={audio.muted ? 'soundOff' : 'soundOn'} className="w-4 h-4" />
                <span className="hidden sm:inline">{audio.muted ? 'Sessiz' : 'Ses Açık'}</span>
              </button>

              <button
                type="button"
                onClick={handleTogglePause}
                className="px-2.5 sm:px-3 py-1.5 min-h-[40px] border-2 border-[#FFD34E] bg-[#243F89] text-white hover:bg-[#3354B0] font-pixel text-xs cursor-pointer"
              >
                {hud.phase === 'TITLE'
                  ? 'Başlat'
                  : hud.phase === 'PAUSED'
                    ? 'Devam'
                    : 'Duraklat'}
              </button>

              <button
                type="button"
                onClick={() => setExpandedMode((prev) => !prev)}
                className="px-2.5 py-1.5 min-h-[40px] border-2 border-[#6488FF] bg-[#141426] text-[#FFF1C1] hover:bg-[#243F89] font-pixel text-xs cursor-pointer"
              >
                {expandedMode ? 'Küçült' : 'Tam Ekran'}
              </button>

              {hud.phase !== 'TITLE' && (
                <button
                  type="button"
                  onClick={() => {
                    engineRef.current?.pauseIfPlaying();
                    setConfirmRestart(true);
                  }}
                  className="px-2.5 py-1.5 min-h-[40px] border-2 border-[#B94C20] bg-[#141426] text-[#FFF1C1] hover:bg-[#B94C20] font-pixel text-xs cursor-pointer"
                >
                  Sıfırla
                </button>
              )}

              {(consoleEngaged || expandedMode) && (
                <button
                  type="button"
                  onClick={handleExitConsole}
                  className="px-2.5 py-1.5 min-h-[40px] border-2 border-[#FFF1C1]/60 bg-[#141426] text-[#FFF1C1] hover:bg-[#2B2B4B] font-pixel text-xs cursor-pointer"
                >
                  Çık
                </button>
              )}
            </div>
          </div>

          {/* Accessible HTML Game HUD */}
          <div
            aria-label="Oyun durum paneli"
            className="game-hud-strip grid grid-cols-2 lg:grid-cols-4 gap-2 bg-[#141426] border-2 border-[#6488FF] p-2 sm:p-3 mb-2 text-xs"
          >
            <div>
              <span className="font-hud text-[8px] sm:text-[9px] text-[#89A7FF] block">JAM PROGRESS</span>
              <span className="font-pixel text-sm sm:text-base font-bold text-[#FFD34E] tabular-nums">
                {hud.jamHours} / 48 SAAT
              </span>
              <span className="hidden sm:block font-body text-[10px] text-[#FFF1C1]/75">
                Temsili oyun süreci
              </span>
            </div>

            <div>
              <span className="font-hud text-[8px] sm:text-[9px] text-[#89A7FF] block">SKOR / SÜRE</span>
              <span className="font-pixel text-sm sm:text-base font-bold text-white tabular-nums">
                {hud.score} · {formatTime(hud.elapsedSeconds)}
              </span>
              <span className="hidden sm:block font-body text-[10px] text-[#FFF1C1]/75 tabular-nums">
                Rekor: {hud.highScore}
              </span>
            </div>

            <div>
              <span className="font-hud text-[8px] sm:text-[9px] text-[#89A7FF] block">CAN & GÜÇ</span>
              <div className="flex flex-wrap items-center gap-1.5 mt-1" aria-label={`Kalan can: ${hud.lives} / 3`}>
                <div className="flex items-center gap-0.5">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className={i < hud.lives ? 'opacity-100' : 'opacity-25'}>
                      <PixelIcon kind="heart" className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </span>
                  ))}
                </div>
                <span
                  className={`font-hud text-[8px] px-1.5 py-0.5 border ${
                    hud.poweredUp
                      ? 'border-[#FFD34E] bg-[#B94C20] text-[#FFD34E]'
                      : 'border-[#FFF1C1]/30 bg-[#1E1E38] text-[#FFF1C1]/80'
                  }`}
                >
                  {hud.poweredUp ? 'SÜPER' : 'NORMAL'}
                </span>
              </div>
            </div>

            <div>
              <span className="font-hud text-[8px] sm:text-[9px] text-[#89A7FF] block">
                MODÜLLER ({earnedCount}/4)
              </span>
              <div className="mt-1 grid grid-cols-2 gap-1 font-body text-[9px] sm:text-[10px]">
                {(
                  [
                    ['idea', 'FİKİR'],
                    ['design', 'TASARIM'],
                    ['code', 'KOD'],
                    ['test', 'TEST'],
                  ] as const
                ).map(([key, label]) => {
                  const done = hud.modules[key];
                  return (
                    <span
                      key={key}
                      className={`inline-flex items-center gap-1 px-1 py-0.5 border truncate ${
                        done
                          ? 'border-[#43A047] bg-[#1B4D20] text-white font-bold'
                          : 'border-[#FFF1C1]/25 bg-[#1E1E38] text-[#FFF1C1]/65'
                      }`}
                    >
                      <PixelIcon kind={key} className="w-2.5 h-2.5 shrink-0" />
                      <span className="truncate">
                        {label} {done ? '✓' : ''}
                      </span>
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Live Objective / Interaction Status Bar */}
          <div
            aria-live="polite"
            className="mb-2 min-h-[32px] flex flex-wrap items-center justify-between gap-1.5 bg-[#141426] border-2 border-[#FFF1C1]/25 px-2.5 py-1 font-body text-[11px] sm:text-xs text-[#FFF1C1]"
          >
            <span>
              {hud.statusBanner ??
                hud.interactHint ??
                (hud.levelId === 'world_1_1'
                  ? hud.modules.idea && hud.selectedGoal
                    ? '1. bölüm hazır! Sağdaki yeşil borudan 2. bölüme geç →'
                    : `Görev: ? bloğuna vur (${hud.modules.idea ? '✓' : '0/1'}) ve HEDEF TERMİNALİ (E) ile hedef seç (${hud.selectedGoal ? '✓' : 'seçilmedi'}).`
                  : hud.levelId === 'world_1_2'
                    ? hud.modules.design
                      ? 'TASARIM modülü tamam! Sağdaki yeşil çıkış kapısından 3. bölüme geç →'
                      : `Görev: 3 takım arkadaşınla konuş (${hud.npcsTalkedCount}/3) ve TEMA TERMİNALİ (E) ile temayı seç (${hud.selectedTheme ? '✓' : 'seçilmedi'}).`
                    : hud.levelId === 'world_1_3'
                      ? hud.gateOpen
                        ? 'Kapı açık! Sağdaki test parkurunu geçip bayrağa ulaş →'
                        : `Görev: 3 kod parçasını topla (${hud.codeFragmentsCollected}/3) · Köprü (${hud.bridgeFixed ? '✓' : '2 kod'}) · Kapı (${hud.gateOpen ? '✓' : '3 kod'}).`
                      : hud.levelId === 'final_stage'
                        ? 'Görev: Sahnedeki OYUN KONSOLU (E) ile 4 modüllü kartuşunu yerleştir!'
                        : hud.selectedGoal === 'stars'
                          ? hud.microStarsCollected >= hud.microStarsTotal
                            ? '3/3 Yıldız tamam! Sağdaki yeşil çıkış kapısına ulaş →'
                            : `Final Mikro Oyun: 3 yıldızı topla (${hud.microStarsCollected}/${hud.microStarsTotal}) ve çıkış kapısına ulaş!`
                          : 'Final Mikro Oyun: Düşmanları aşarak bölüm sonu bayrağına ulaş!')}
            </span>
            {hud.selectedGoal && (
              <span className="font-hud text-[8px] sm:text-[9px] text-[#FFD34E] whitespace-nowrap">
                {hud.selectedGoal === 'flag' ? 'BAYRAK' : '3 YILDIZ'}
                {hud.selectedTheme ? ` · ${hud.selectedTheme === 'day' ? 'GÜNDÜZ' : 'GECE'}` : ''}
              </span>
            )}
          </div>

          {/* 16:9 Canvas Viewport (Tap-to-Start friendly on mobile!) */}
          <div className="relative w-full aspect-[16/9] max-h-[58dvh] mx-auto bg-[#141426] border-4 border-[#090914] overflow-hidden">
            <canvas
              ref={canvasRef}
              width={VIEW_WIDTH}
              height={VIEW_HEIGHT}
              onPointerDown={handleCanvasPointerDown}
              className="w-full h-full block pixelated touch-none"
            />

            {/* TITLE OVERLAY */}
            {hud.phase === 'TITLE' && (
              <div className="absolute inset-0 bg-[#141426]/88 flex flex-col items-center justify-center p-3 sm:p-5 text-center">
                <p className="font-hud text-[8px] sm:text-xs text-[#FFD34E]">
                  THE 48-HOUR CHALLENGE
                </p>
                <h3 className="mt-1 sm:mt-2 font-pixel text-lg sm:text-4xl font-bold text-white">
                  GENÇTEK: GAME JAM QUEST
                </h3>
                <p className="mt-1.5 max-w-lg font-body text-[11px] sm:text-sm text-[#FFF1C1] leading-snug hidden sm:block">
                  4 bölüm · 4 kartuş modülü · Güç Mantarı · Düşmanların üstüne zıpla · Finalde kendi seçtiğin mikro oyunu oyna!
                </p>
                <div className="mt-2.5 sm:mt-4 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={engageAndStart}
                    className="pixel-btn pixel-btn-gold text-xs sm:text-base"
                  >
                    <PixelIcon kind="play" className="w-4 h-4" />
                    <span>OYUNU BAŞLAT (P)</span>
                  </button>
                  {!expandedMode && (
                    <button
                      type="button"
                      onClick={startMobileFullscreen}
                      className="sm:hidden pixel-btn pixel-btn-green text-xs"
                    >
                      TELEFONDA TAM EKRAN OYNA
                    </button>
                  )}
                </div>
                <p className="mt-2 font-body text-[10px] sm:text-[11px] text-[#89A7FF]">
                  Dokunmatik pedlerle kaydır & zıpla · Klavye: A/D, Space, E
                </p>
              </div>
            )}

            {/* LEVEL TRANSITION OVERLAY */}
            {hud.phase === 'LEVEL_TRANSITION' && (
              <div className="absolute inset-0 bg-[#141426]/95 flex flex-col items-center justify-center p-4 text-center">
                <CartridgeIcon stage={earnedCount >= 4 ? 3 : earnedCount >= 2 ? 2 : 1} className="w-10 h-10 sm:w-12 sm:h-12 mb-2" />
                <p className="font-pixel text-xl sm:text-3xl font-bold text-[#FFD34E]">
                  {hud.transitionTitle}
                </p>
                <p className="mt-1 font-body text-xs sm:text-sm text-[#FFF1C1]">
                  {hud.transitionSubtitle}
                </p>
              </div>
            )}

            {/* PAUSED OVERLAY */}
            {hud.phase === 'PAUSED' && !confirmRestart && (
              <div className="absolute inset-0 bg-[#141426]/88 flex flex-col items-center justify-center p-3 text-center">
                <p className="font-pixel text-2xl sm:text-3xl font-bold text-[#FFD34E]">DURAKLATILDI</p>
                <div className="mt-3 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setConsoleEngaged(true);
                      engineRef.current?.resume();
                      focusConsoleDesktopOnly();
                    }}
                    className="pixel-btn pixel-btn-gold text-xs sm:text-sm"
                  >
                    Devam Et (P)
                  </button>
                  <button
                    type="button"
                    onClick={handleExitConsole}
                    className="pixel-btn pixel-btn-night text-xs sm:text-sm"
                  >
                    Sayfaya Dön
                  </button>
                </div>
              </div>
            )}

            {/* GAME OVER OVERLAY */}
            {hud.phase === 'GAME_OVER' && (
              <div className="absolute inset-0 bg-[#141426]/94 flex flex-col items-center justify-center p-3 sm:p-5 text-center">
                <p className="font-hud text-[10px] text-[#E53935]">3 CAN TÜKENDİ</p>
                <h4 className="mt-1 font-pixel text-2xl sm:text-4xl font-bold text-white">
                  GAME OVER
                </h4>
                <div className="mt-3 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={engageAndStart}
                    className="pixel-btn pixel-btn-gold text-xs sm:text-sm"
                  >
                    TEKRAR DENE
                  </button>
                  <a
                    href="#muracaat"
                    onClick={handleExitConsole}
                    className="pixel-btn pixel-btn-cream text-xs sm:text-sm"
                  >
                    MÜRACAAT BİLGİLERİ
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Direct 1-Tap Mobile Contextual Interaction CTA when standing near NPC / Terminal */}
          {hud.interactHint && (hud.phase === 'PLAYING' || hud.phase === 'MICRO_GAME') && (
            <button
              type="button"
              onClick={() => engineRef.current?.triggerInteract()}
              className="mt-2.5 w-full pixel-btn pixel-btn-green text-xs sm:text-sm py-2.5"
            >
              ▶ {hud.interactHint.replace(' için E tuşuna bas', '')} — DOKUN / AÇ
            </button>
          )}

          {/* Centered Viewport Modal for NPC / Terminal Dialogs (never hidden below the fold!) */}
          {hud.phase === 'DIALOG' && hud.dialog && (
            <div className="fixed inset-0 z-[110] bg-[#141426]/80 flex items-center justify-center p-4 overflow-y-auto">
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="game-dialog-title"
                className="w-full max-w-xl pixel-box-gold bg-[#141426] p-4 sm:p-6 text-left max-h-[90dvh] overflow-y-auto"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-hud text-[9px] text-[#74D378]">{hud.dialog.speaker}</p>
                    <h4
                      id="game-dialog-title"
                      className="mt-1 font-pixel text-xl sm:text-2xl font-bold text-[#FFD34E]"
                    >
                      {hud.dialog.title}
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => engineRef.current?.closeDialog()}
                    className="px-3 py-1.5 min-h-[40px] border-2 border-[#FFF1C1] bg-[#1E1E38] text-xs font-pixel text-white cursor-pointer shrink-0"
                  >
                    Kapat (Esc)
                  </button>
                </div>

                <p className="mt-2.5 font-body text-xs sm:text-sm leading-relaxed text-[#FFF1C1]">
                  {hud.dialog.body}
                </p>

                {hud.dialog.note && (
                  <p className="mt-2 font-body text-[11px] text-[#89A7FF]">{hud.dialog.note}</p>
                )}

                {hud.dialog.choices && hud.dialog.choices.length > 0 ? (
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {hud.dialog.choices.map((choice) => (
                      <button
                        key={choice.id}
                        type="button"
                        disabled={choice.disabled}
                        onClick={() => engineRef.current?.selectDialogOption(choice.id)}
                        className={`w-full text-left p-3 min-h-[52px] border-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                          choice.active
                            ? 'border-[#FFD34E] bg-[#243F89] text-white'
                            : 'border-[#FFF1C1]/50 bg-[#1E1E38] text-[#FFF1C1] hover:border-[#FFD34E]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-pixel text-sm sm:text-base font-bold text-[#FFD34E] flex items-center gap-2">
                            {choice.previewColor && (
                              <span
                                aria-hidden="true"
                                className="inline-block w-4 h-4 border-2 border-white shrink-0"
                                style={{ backgroundColor: choice.previewColor }}
                              />
                            )}
                            {choice.label}
                          </span>
                          {choice.active && (
                            <span className="font-hud text-[8px] text-[#74D378]">SEÇİLİ</span>
                          )}
                        </div>
                        <p className="mt-1 font-body text-xs text-[#FFF1C1]/85">
                          {choice.description}
                        </p>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={() => engineRef.current?.closeDialog()}
                      className="pixel-btn pixel-btn-gold text-xs sm:text-sm w-full sm:w-auto"
                    >
                      Devam Et (Esc)
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Centered Restart Confirmation Modal */}
          {confirmRestart && (
            <div className="fixed inset-0 z-[110] bg-[#141426]/80 flex items-center justify-center p-4">
              <div
                role="dialog"
                aria-modal="true"
                aria-label="Yeniden başlatma onayı"
                className="w-full max-w-md pixel-box-gold bg-[#141426] p-5 text-center"
              >
                <h4 className="font-pixel text-xl font-bold text-[#FFD34E]">
                  Oyunu Yeniden Başlat?
                </h4>
                <p className="mt-1.5 font-body text-xs text-[#FFF1C1]">
                  Mevcut ilerleme sıfırlanarak WORLD 1-1 başlangıcına dönülecek.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmRestart(false);
                      engageAndStart();
                    }}
                    className="pixel-btn pixel-btn-brick text-xs"
                  >
                    Evet, Sıfırla
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmRestart(false);
                      engineRef.current?.resume();
                    }}
                    className="pixel-btn pixel-btn-cream text-xs"
                  >
                    Vazgeç
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* GAME READY Results Panel */}
          {hud.phase === 'COMPLETE' && (
            <div className="mt-3 pixel-box-gold bg-[#141426] p-4 sm:p-6 text-center">
              <div className="flex justify-center mb-2">
                <CartridgeIcon stage={3} className="w-12 h-12" />
              </div>
              <p className="font-hud text-[9px] sm:text-[10px] text-[#74D378]">
                4/4 MODÜL · MİKRO OYUN TAMAMLANDI
              </p>
              <h4 className="mt-1 font-pixel text-3xl sm:text-4xl font-bold text-[#FFD34E]">
                GAME READY!
              </h4>

              <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2 text-left bg-[#1E1E38] border-2 border-[#6488FF] p-3 font-body text-xs">
                <div>
                  <span className="text-[#89A7FF] block text-[10px]">OYUN HEDEFİ</span>
                  <strong className="text-white">
                    {hud.selectedGoal === 'stars' ? '3 Yıldız + Çıkış' : 'Bayrağa Ulaş'}
                  </strong>
                </div>
                <div>
                  <span className="text-[#89A7FF] block text-[10px]">TEMA</span>
                  <strong className="text-white">
                    {hud.selectedTheme === 'night' ? 'Gece' : 'Gündüz'}
                  </strong>
                </div>
                <div>
                  <span className="text-[#89A7FF] block text-[10px]">SÜRE</span>
                  <strong className="text-white tabular-nums">
                    {formatTime(hud.elapsedSeconds)}
                  </strong>
                </div>
                <div>
                  <span className="text-[#89A7FF] block text-[10px]">PUAN</span>
                  <strong className="text-[#FFD34E] tabular-nums">{hud.score}</strong>
                </div>
              </div>

              <p className="mt-2 font-body text-[11px] text-[#FFF1C1]/80">
                Tamamlanan modüller: FİKİR · TASARIM · KOD · TEST · Etkisizleştirilen düşman: {hud.enemiesStomped}. Bu oyun içi başarı gerçek yarışma başarısı veya başvuru kabulü değildir.
              </p>

              <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  onClick={engageAndStart}
                  className="pixel-btn pixel-btn-gold text-xs sm:text-sm w-full sm:w-auto"
                >
                  TEKRAR OYNA
                </button>
                <a
                  href="#training"
                  onClick={handleExitConsole}
                  className="pixel-btn pixel-btn-cream text-xs sm:text-sm w-full sm:w-auto"
                >
                  ETKİNLİĞİ KEŞFET
                </a>
                <a
                  href="#muracaat"
                  onClick={handleExitConsole}
                  className="pixel-btn pixel-btn-green text-xs sm:text-sm w-full sm:w-auto"
                >
                  MÜRACAAT BİLGİLERİ
                </a>
              </div>
            </div>
          )}

          {/* Ergonomic Slideable Multi-Touch Handheld Controls (Phone & Tablet Ready!) */}
          <div className="touch-pad-zone mt-3 pt-2 pb-[env(safe-area-inset-bottom)] flex items-center justify-between gap-2 sm:gap-3 select-none">
            {/* Unified Slideable Left/Right D-Pad */}
            <div
              ref={dpadRef}
              role="group"
              aria-label="Kaydırılabilir sol ve sağ yön pedi"
              onContextMenu={(e) => e.preventDefault()}
              onPointerDown={handleDpadPointerDown}
              onPointerMove={handleDpadPointerMove}
              onPointerUp={(e) => releaseDpad(e.pointerId)}
              onPointerCancel={(e) => releaseDpad(e.pointerId)}
              onLostPointerCapture={(e) => releaseDpad(e.pointerId)}
              className="touch-pad-zone flex-1 max-w-[172px] grid grid-cols-2 gap-1.5 bg-[#141426] p-1.5 border-4 border-[#090914] shadow-[4px_4px_0_#070712]"
            >
              <button
                type="button"
                tabIndex={-1}
                aria-label="Sola yürü"
                className={`touch-pad-btn pointer-events-none font-pixel font-bold text-2xl flex items-center justify-center border-2 w-full min-h-[62px] ${
                  activeTouches.left
                    ? 'bg-[#6488FF] text-white border-white translate-y-[2px]'
                    : 'bg-[#1E1E38] text-[#FFF1C1] border-[#FFF1C1]/70'
                }`}
              >
                ◀
              </button>
              <button
                type="button"
                tabIndex={-1}
                aria-label="Sağa yürü"
                className={`touch-pad-btn pointer-events-none font-pixel font-bold text-2xl flex items-center justify-center border-2 w-full min-h-[62px] ${
                  activeTouches.right
                    ? 'bg-[#6488FF] text-white border-white translate-y-[2px]'
                    : 'bg-[#1E1E38] text-[#FFF1C1] border-[#FFF1C1]/70'
                }`}
              >
                ▶
              </button>
            </div>

            <p className="hidden lg:block font-body text-[11px] text-[#FFF1C1]/75 text-center">
              Klavye: A/D veya ←/→ · Zıpla: Space/W/↑ · Etkileşim: E · Duraklat: P · Çık: Esc
            </p>

            {/* Right Thumb Action Buttons (E + Big Jump) */}
            <div
              className="touch-pad-zone flex-1 max-w-[184px] lg:max-w-none lg:flex-none flex items-center justify-end gap-2"
              role="group"
              aria-label="Aksiyon kontrolleri"
            >
              <button
                type="button"
                aria-label="NPC veya terminal ile etkileşim"
                {...bindActionTouch('interact')}
                className={`touch-pad-btn pixel-btn text-xs sm:text-sm px-3 sm:px-4 min-w-[54px] min-h-[62px] ${
                  activeTouches.interact
                    ? 'bg-[#74D378] text-[#141426] translate-y-[2px]'
                    : hud.interactHint
                      ? 'pixel-btn-green ring-4 ring-[#FFD34E]'
                      : 'pixel-btn-green'
                }`}
              >
                <span className="sm:hidden font-bold text-base">AÇ</span>
                <span className="hidden sm:inline">ETKİLEŞİM (E)</span>
              </button>
              <button
                type="button"
                aria-label="Zıpla"
                {...bindActionTouch('jump')}
                className={`touch-pad-btn pixel-btn text-xs sm:text-sm px-3.5 sm:px-5 flex-1 sm:flex-none min-w-[82px] min-h-[62px] ${
                  activeTouches.jump
                    ? 'bg-[#FFF1C1] text-[#141426] translate-y-[2px]'
                    : 'pixel-btn-gold'
                }`}
              >
                ▲ ZIPLA
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
