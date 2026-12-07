import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AudioSettings, retroAudio } from '../game/audio';
import { GameJamQuestEngine } from '../game/engine';
import { VirtualControl } from '../game/input';
import { VIEW_HEIGHT, VIEW_WIDTH } from '../game/levels';
import { HudSnapshot } from '../game/questState';
import { CartridgeIcon, PixelIcon } from './PixelArt';

export interface BonusGameProps {
  audio: AudioSettings;
  onToggleMute: () => void;
  autoStart?: boolean;
  initialExpanded?: boolean;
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
  difficultyMode: 'normal',
  routesV2Enabled: false,
  poweredUp: false,
  enemiesStomped: 0,
  elapsedSeconds: 0,
  selectedGoal: null,
  selectedTheme: null,
  selectedRoute: null,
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

function triggerHaptic(ms = 10): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(ms);
    }
  } catch {
    // Ignore unsupported devices
  }
}

function isMobileTouchViewport(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(pointer: coarse)').matches ||
    window.innerWidth < 768
  );
}

export function BonusGame({
  audio,
  onToggleMute,
  autoStart = false,
  initialExpanded = false,
}: BonusGameProps) {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const consoleRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const joystickRef = useRef<HTMLDivElement | null>(null);
  const dialogBoxRef = useRef<HTMLDivElement | null>(null);
  const restartBoxRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GameJamQuestEngine | null>(null);
  const expandedModeRef = useRef(initialExpanded);
  const autoStartTriggeredRef = useRef(false);
  const wasPlayingBeforeRestartRef = useRef(false);
  const joystickPointerIdRef = useRef<number | null>(null);
  const jumpPointerIdRef = useRef<number | null>(null);
  const lastStickDirRef = useRef<'left' | 'right' | null>(null);
  const stickJumpActiveRef = useRef(false);
  const buttonJumpActiveRef = useRef(false);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [consoleEngaged, setConsoleEngaged] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const [expandedMode, setExpandedMode] = useState(initialExpanded);
  const [showTutorial, setShowTutorial] = useState(true);
  const [leftHanded, setLeftHanded] = useState(false);
  const [joystickActive, setJoystickActive] = useState(false);
  const [joystickJumpActive, setJoystickJumpActive] = useState(false);
  const [joystickKnob, setJoystickKnob] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [activeTouches, setActiveTouches] = useState<Record<VirtualControl, boolean>>({
    left: false,
    right: false,
    jump: false,
    interact: false,
  });

  useEffect(() => {
    expandedModeRef.current = expandedMode;
  }, [expandedMode]);

  const releaseAllTouches = useCallback(() => {
    joystickPointerIdRef.current = null;
    jumpPointerIdRef.current = null;
    lastStickDirRef.current = null;
    stickJumpActiveRef.current = false;
    buttonJumpActiveRef.current = false;
    setJoystickActive(false);
    setJoystickJumpActive(false);
    setJoystickKnob({ x: 0, y: 0 });
    setActiveTouches({ left: false, right: false, jump: false, interact: false });
    const engine = engineRef.current;
    if (engine) {
      engine.setVirtualControl('left', false);
      engine.setVirtualControl('right', false);
      engine.setVirtualControl('jump', false);
      engine.setVirtualControl('interact', false);
    }
  }, []);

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
        expandedModeRef.current = false;
        consoleRef.current?.blur();
      }
    );
    engineRef.current = engine;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const visibleNow = expandedModeRef.current || entry.isIntersecting;
        engine.setVisible(visibleNow);
        if (!visibleNow) {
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

    if (autoStart && !autoStartTriggeredRef.current) {
      autoStartTriggeredRef.current = true;
      const useExpanded = initialExpanded || isMobileTouchViewport();
      if (useExpanded) {
        setExpandedMode(true);
        expandedModeRef.current = true;
      }
      setConsoleEngaged(true);
      engine.setVisible(true);
      engine.setEngaged(true);
      engine.startNewGame();
      const isCoarseTouch =
        typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
      if (!isCoarseTouch) {
        consoleRef.current?.focus();
      }
    }

    return () => {
      observer.disconnect();
      engine.destroy();
      engineRef.current = null;
      autoStartTriggeredRef.current = false;
    };
  }, [autoStart, initialExpanded]);

  useEffect(() => {
    if (hud.phase !== 'PLAYING' && hud.phase !== 'MICRO_GAME') {
      releaseAllTouches();
    }
  }, [hud.phase, releaseAllTouches]);

  useEffect(() => {
    const onResetTouches = () => releaseAllTouches();
    window.addEventListener('blur', onResetTouches);
    window.addEventListener('orientationchange', onResetTouches);
    document.addEventListener('visibilitychange', onResetTouches);
    return () => {
      window.removeEventListener('blur', onResetTouches);
      window.removeEventListener('orientationchange', onResetTouches);
      document.removeEventListener('visibilitychange', onResetTouches);
    };
  }, [releaseAllTouches]);

  useEffect(() => {
    if (!expandedMode) return;
    const prevOverflow = document.body.style.overflow;
    const prevOverscroll = document.body.style.overscrollBehavior;
    document.body.style.overflow = 'hidden';
    document.body.style.overscrollBehavior = 'none';
    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.overscrollBehavior = prevOverscroll;
    };
  }, [expandedMode]);

  const focusConsoleDesktopOnly = useCallback(() => {
    const isCoarseTouch =
      typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
    if (!isCoarseTouch) {
      consoleRef.current?.focus();
    }
  }, []);

  const openRestartConfirm = useCallback(() => {
    const currentPhase = engineRef.current?.getSnapshot().phase;
    wasPlayingBeforeRestartRef.current =
      currentPhase === 'PLAYING' || currentPhase === 'MICRO_GAME';
    engineRef.current?.pauseIfPlaying();
    setConfirmRestart(true);
  }, []);

  const cancelRestartConfirm = useCallback(() => {
    setConfirmRestart(false);
    if (wasPlayingBeforeRestartRef.current) {
      engineRef.current?.resume();
    }
    wasPlayingBeforeRestartRef.current = false;
    focusConsoleDesktopOnly();
  }, [focusConsoleDesktopOnly]);

  useEffect(() => {
    if (!consoleEngaged) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code === 'KeyR' && !e.repeat && hud.phase !== 'TITLE' && hud.phase !== 'DIALOG') {
        e.preventDefault();
        openRestartConfirm();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [consoleEngaged, hud.phase, openRestartConfirm]);

  // Modal focus trap & Escape handling for both NPC/Terminal dialog and Restart confirmation (TECH-05)
  useEffect(() => {
    const activeContainer = confirmRestart
      ? restartBoxRef.current
      : hud.phase === 'DIALOG'
        ? dialogBoxRef.current
        : null;
    if (!activeContainer) return;

    const focusables = Array.from(
      activeContainer.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
      )
    );
    focusables[0]?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && confirmRestart) {
        e.preventDefault();
        e.stopImmediatePropagation();
        cancelRestartConfirm();
        return;
      }
      if (e.key === 'Tab' && focusables.length > 0) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const current = document.activeElement as HTMLElement | null;
        if (e.shiftKey) {
          if (!current || current === first || !activeContainer.contains(current)) {
            e.preventDefault();
            last.focus();
          }
        } else if (!current || current === last || !activeContainer.contains(current)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [confirmRestart, hud.phase, hud.dialog, cancelRestartConfirm]);

  const engageAndStart = (forceFullscreen = false, forceMode?: 'normal' | 'easy') => {
    retroAudio.unlock();
    if (forceMode) {
      engineRef.current?.setDifficultyMode(forceMode);
    }
    if (forceFullscreen || isMobileTouchViewport()) {
      setExpandedMode(true);
      expandedModeRef.current = true;
    }
    setConsoleEngaged(true);
    setConfirmRestart(false);
    engineRef.current?.setEngaged(true);
    engineRef.current?.startNewGame();
    focusConsoleDesktopOnly();
  };

  const handleToggleDifficulty = () => {
    retroAudio.unlock();
    const nextMode = hud.difficultyMode === 'easy' ? 'normal' : 'easy';
    engineRef.current?.setDifficultyMode(nextMode);
  };

  const handleTogglePause = () => {
    retroAudio.unlock();
    const engine = engineRef.current;
    if (!engine) return;
    if (hud.phase === 'TITLE') {
      engageAndStart(false);
    } else if (hud.phase === 'PAUSED') {
      setConsoleEngaged(true);
      engine.resume();
      focusConsoleDesktopOnly();
    } else if (hud.phase === 'PLAYING' || hud.phase === 'MICRO_GAME') {
      engine.pause();
    }
  };

  const handleExitConsole = () => {
    releaseAllTouches();
    const engine = engineRef.current;
    const currentPhase = engine?.getSnapshot().phase;
    if (
      currentPhase === 'COMPLETE' ||
      currentPhase === 'GAME_OVER' ||
      currentPhase === 'DIALOG'
    ) {
      engine?.exitToTitle();
    } else {
      engine?.pauseIfPlaying();
      engine?.setEngaged(false);
    }
    setConsoleEngaged(false);
    setConfirmRestart(false);
    setExpandedMode(false);
    expandedModeRef.current = false;
    document.body.style.overflow = '';
    document.body.style.overscrollBehavior = '';
    consoleRef.current?.blur();
  };

  const handleExitToSection = (sectionId: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    handleExitConsole();
    window.history.replaceState(null, '', `#${sectionId}`);
    const scrollToTarget = () => {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
    if (typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(scrollToTarget);
    } else {
      scrollToTarget();
    }
  };

  const updateTouchControl = (control: VirtualControl, active: boolean) => {
    setActiveTouches((prev) => (prev[control] === active ? prev : { ...prev, [control]: active }));
    engineRef.current?.setVirtualControl(control, active);
  };

  const ensureActiveForTouch = (): boolean => {
    retroAudio.unlock();
    if (hud.phase === 'TITLE') {
      engageAndStart(true);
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

  const syncJumpControl = () => {
    updateTouchControl('jump', stickJumpActiveRef.current || buttonJumpActiveRef.current);
  };

  // Zero-latency upper-arc arcade thumbstick tracked by pointerId (downward disabled, upward triggers jump)
  const applyJoystickFromPoint = (clientX: number, clientY: number) => {
    const el = joystickRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const rawDx = clientX - cx;
    const rawDy = clientY - cy;

    // Disable downward travel completely: knob only moves left, right, and upward (y <= 0)
    const clampedDy = Math.min(0, rawDy);
    const maxRadius = Math.max(24, rect.width * 0.27);
    const dist = Math.hypot(rawDx, clampedDy);
    const scale = dist > maxRadius ? maxRadius / dist : 1;
    setJoystickKnob({
      x: rawDx * scale,
      y: clampedDy * scale,
    });

    // Crisp horizontal & upward jump activation thresholds
    const deadzone = Math.max(9, rect.width * 0.085);
    const jumpThreshold = Math.max(14, rect.width * 0.14);

    let nextDir: 'left' | 'right' | null = null;
    if (rawDx < -deadzone) {
      nextDir = 'left';
    } else if (rawDx > deadzone) {
      nextDir = 'right';
    }

    const nextStickJump = clampedDy < -jumpThreshold;

    if (lastStickDirRef.current !== nextDir) {
      lastStickDirRef.current = nextDir;
      if (nextDir !== null) {
        triggerHaptic(8);
      }
    }

    if (stickJumpActiveRef.current !== nextStickJump) {
      stickJumpActiveRef.current = nextStickJump;
      setJoystickJumpActive(nextStickJump);
      if (nextStickJump) {
        triggerHaptic(10);
      }
    }

    updateTouchControl('left', nextDir === 'left');
    updateTouchControl('right', nextDir === 'right');
    syncJumpControl();
  };

  const releaseJoystick = (pointerId?: number) => {
    if (
      pointerId !== undefined &&
      joystickPointerIdRef.current !== null &&
      pointerId !== joystickPointerIdRef.current
    ) {
      return;
    }
    joystickPointerIdRef.current = null;
    lastStickDirRef.current = null;
    stickJumpActiveRef.current = false;
    setJoystickActive(false);
    setJoystickJumpActive(false);
    setJoystickKnob({ x: 0, y: 0 });
    updateTouchControl('left', false);
    updateTouchControl('right', false);
    syncJumpControl();
  };

  const handleJoystickPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    retroAudio.unlock();
    joystickPointerIdRef.current = e.pointerId;
    setJoystickActive(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Safe fallback
    }
    if (!ensureActiveForTouch()) return;
    applyJoystickFromPoint(e.clientX, e.clientY);
  };

  const handleJoystickPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joystickPointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    applyJoystickFromPoint(e.clientX, e.clientY);
  };

  const bindActionTouch = (control: 'jump' | 'interact') => ({
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      retroAudio.unlock();
      if (control === 'jump') {
        jumpPointerIdRef.current = e.pointerId;
      }
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Fallback safely if pointer capture unavailable
      }
      if (!ensureActiveForTouch()) return;
      triggerHaptic(control === 'jump' ? 12 : 16);
      if (control === 'interact') {
        setActiveTouches((prev) => ({ ...prev, interact: true }));
        engineRef.current?.triggerInteract();
      } else {
        buttonJumpActiveRef.current = true;
        syncJumpControl();
      }
    },
    onPointerUp: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      if (control === 'interact') {
        setActiveTouches((prev) => ({ ...prev, interact: false }));
      } else {
        if (jumpPointerIdRef.current !== null && e.pointerId !== jumpPointerIdRef.current) return;
        jumpPointerIdRef.current = null;
        buttonJumpActiveRef.current = false;
        syncJumpControl();
      }
    },
    onPointerCancel: () => {
      if (control === 'interact') {
        setActiveTouches((prev) => ({ ...prev, interact: false }));
      } else {
        jumpPointerIdRef.current = null;
        buttonJumpActiveRef.current = false;
        syncJumpControl();
      }
    },
    onLostPointerCapture: () => {
      if (control === 'interact') {
        setActiveTouches((prev) => ({ ...prev, interact: false }));
      } else {
        jumpPointerIdRef.current = null;
        buttonJumpActiveRef.current = false;
        syncJumpControl();
      }
    },
  });

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    retroAudio.unlock();
    if (hud.phase === 'TITLE') {
      engageAndStart(false);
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
      if (e.pointerType !== 'mouse') {
        e.preventDefault();
        triggerHaptic(12);
        if (hud.interactHint) {
          engineRef.current?.triggerInteract();
        } else {
          updateTouchControl('jump', true);
          window.setTimeout(() => updateTouchControl('jump', false), 200);
        }
      }
    }
  };

  const earnedCount =
    (hud.modules.idea ? 1 : 0) +
    (hud.modules.design ? 1 : 0) +
    (hud.modules.code ? 1 : 0) +
    (hud.modules.test ? 1 : 0);

  const persistentObjective =
    hud.levelId === 'world_1_1'
      ? hud.modules.idea && hud.selectedGoal
        ? '1. bölüm hazır! Sağdaki yeşil borudan 2. bölüme geç →'
        : `Şimdi: ? bloğuna vur (${hud.modules.idea ? '✓' : '0/1'}) ve HEDEF TERMİNALİ ile hedef seç (${hud.selectedGoal ? '✓' : 'seçilmedi'}) →`
      : hud.levelId === 'world_1_2'
        ? hud.modules.design
          ? 'TASARIM modülü tamam! Sağdaki yeşil çıkış kapısından devam et →'
          : hud.routesV2Enabled
            ? `Şimdi: 3 takım arkadaşınla konuş (${hud.npcsTalkedCount}/3) · ROTA (${hud.selectedRoute ? '✓' : 'seçilmedi'}) · TEMA (${hud.selectedTheme ? '✓' : 'seçilmedi'}) →`
            : `Şimdi: 3 takım arkadaşınla konuş (${hud.npcsTalkedCount}/3) ve TEMA TERMİNALİ ile temayı seç (${hud.selectedTheme ? '✓' : 'seçilmedi'}) →`
        : hud.levelId === 'world_1_3'
          ? hud.gateOpen
            ? 'Kapı açık! Sağdaki test parkurunu geçip TEST bayrağına ulaş →'
            : `Şimdi: 3 kod parçasını topla (${hud.codeFragmentsCollected}/3) · Köprü (${hud.bridgeFixed ? '✓' : '2 kod'}) · Kapı (${hud.gateOpen ? '✓' : '3 kod'}) →`
          : hud.levelId === 'final_stage'
            ? 'Şimdi: Sahnedeki OYUN KONSOLU (E / AÇ) ile 4 modüllü kartuşunu yerleştir →'
            : hud.selectedGoal === 'stars'
              ? hud.microStarsCollected >= hud.microStarsTotal
                ? '3/3 Yıldız tamam! Sağdaki yeşil çıkış kapısına ulaş →'
                : `Final Mikro Oyun: 3 yıldızı topla (${hud.microStarsCollected}/${hud.microStarsTotal}) ve çıkış kapısına ulaş →`
              : 'Final Mikro Oyun: Düşmanları aşarak sağdaki bölüm sonu bayrağına ulaş →';

  const interactShortLabel = hud.interactHint
    ? hud.interactHint.replace(' için E tuşuna bas', '')
    : null;

  return (
    <div ref={sectionRef} className="section-container">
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

        {/* Arcade Cabinet Container */}
        <div
          ref={consoleRef}
          tabIndex={0}
          onClick={() => {
            retroAudio.unlock();
            if (hud.phase === 'PLAYING' || hud.phase === 'MICRO_GAME') {
              setConsoleEngaged(true);
              engineRef.current?.setEngaged(true);
            }
          }}
          aria-label="GENÇTEK: GAME JAM QUEST oyun konsolu"
          className={`pixel-box-gold outline-none ${
            expandedMode
              ? 'fixed inset-0 z-[95] h-[100dvh] w-screen bg-[#0D0D1B] flex flex-col justify-between overflow-hidden game-handheld-expanded'
              : 'bg-[#1E1E38] p-2.5 sm:p-5'
          } ${consoleEngaged && !expandedMode ? 'ring-4 ring-[#6488FF]' : ''}`}
        >
          {/* Console Top Utility Bar — Clean, single-row, never wraps on 360px phones */}
          <div className="flex items-center justify-between gap-2 pb-2 mb-1.5 border-b-2 border-[#FFF1C1]/15 shrink-0">
            <div className="flex items-center gap-2 text-xs font-body min-w-0">
              <CartridgeIcon
                stage={earnedCount === 0 ? 0 : earnedCount === 1 ? 1 : earnedCount < 4 ? 2 : 3}
                className="w-6 h-6 sm:w-7 sm:h-7 shrink-0"
              />
              <div className="min-w-0">
                <span className="font-hud text-[9px] sm:text-[10px] text-[#FFD34E] block truncate">
                  {hud.worldLabel}
                  <span className="hidden sm:inline"> — {hud.worldSubtitle}</span>
                </span>
                <div className="flex items-center gap-2 mt-0.5">
                  {hud.difficultyMode === 'easy' ? (
                    <span className="sm:hidden font-hud text-[8px] px-1 py-0.5 bg-[#1B4D20] border border-[#74D378] text-[#74D378]">
                      ∞ KOLAY
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-0.5 sm:hidden" aria-label={`Can: ${hud.lives}`}>
                      {[0, 1, 2].map((i) => (
                        <span key={i} className={i < hud.lives ? 'opacity-100' : 'opacity-25'}>
                          <PixelIcon kind="heart" className="w-3 h-3" />
                        </span>
                      ))}
                    </span>
                  )}
                  <span className="sm:hidden font-hud text-[8px] text-[#74D378] tabular-nums">
                    {earnedCount}/4 · {hud.jamHours}H
                  </span>
                  <span className="hidden sm:block text-[11px] text-[#FFF1C1]/80 truncate">
                    {consoleEngaged
                      ? 'Aktif · Joystick veya klavye ile oyna'
                      : 'Başlat düğmesine dokun'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={handleToggleDifficulty}
                aria-pressed={hud.difficultyMode === 'easy'}
                aria-label={
                  hud.difficultyMode === 'easy'
                    ? 'Kolay Mod açık (sınırsız deneme). Normal moda geçmek için tıkla'
                    : 'Normal Mod açık (3 can). Kolay Moda geçmek için tıkla'
                }
                className={`px-2 sm:px-2.5 py-1.5 min-h-[44px] border-2 font-pixel text-xs inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap ${
                  hud.difficultyMode === 'easy'
                    ? 'border-[#74D378] bg-[#1B4D20] text-white'
                    : 'border-[#FFF1C1]/60 bg-[#141426] text-[#FFF1C1] hover:border-[#74D378]'
                }`}
              >
                <span>{hud.difficultyMode === 'easy' ? '∞ Kolay' : 'Normal'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowTutorial((prev) => !prev)}
                aria-expanded={showTutorial}
                aria-label="Kısa oyun ipuçlarını aç veya kapat"
                className={`hidden md:inline-flex items-center px-2.5 py-1.5 min-h-[44px] border-2 font-pixel text-xs cursor-pointer whitespace-nowrap ${
                  showTutorial
                    ? 'border-[#FFD34E] bg-[#243F89] text-[#FFD34E]'
                    : 'border-[#FFF1C1]/50 bg-[#141426] text-[#FFF1C1] hover:border-[#FFD34E]'
                }`}
              >
                ? İpucu
              </button>

              <button
                type="button"
                onClick={() => {
                  retroAudio.unlock();
                  onToggleMute();
                }}
                aria-pressed={audio.muted}
                aria-label={audio.muted ? 'Oyun sesini aç' : 'Oyun sesini kapat'}
                className={`px-2 sm:px-2.5 py-1.5 min-h-[44px] min-w-[44px] border-2 font-pixel text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  audio.muted
                    ? 'border-[#FFD34E] bg-[#B94C20] text-white'
                    : 'border-[#FFF1C1]/70 bg-[#141426] text-[#FFF1C1] hover:bg-[#243F89]'
                }`}
              >
                <PixelIcon kind={audio.muted ? 'soundOff' : 'soundOn'} className="w-4 h-4" />
                <span className="hidden sm:inline">{audio.muted ? 'Sessiz' : 'Ses Açık'}</span>
              </button>

              <button
                type="button"
                onClick={handleTogglePause}
                className="px-2.5 sm:px-3 py-1.5 min-h-[44px] border-2 border-[#FFD34E] bg-[#243F89] text-white hover:bg-[#3354B0] font-pixel text-xs cursor-pointer whitespace-nowrap"
              >
                {hud.phase === 'TITLE'
                  ? 'Başlat'
                  : hud.phase === 'PAUSED'
                    ? 'Devam'
                    : 'Duraklat'}
              </button>

              <button
                type="button"
                onClick={() => {
                  retroAudio.unlock();
                  setExpandedMode((prev) => !prev);
                }}
                className="hidden sm:inline-flex items-center px-2.5 py-1.5 min-h-[44px] border-2 border-[#6488FF] bg-[#141426] text-[#FFF1C1] hover:bg-[#243F89] font-pixel text-xs cursor-pointer whitespace-nowrap"
              >
                {expandedMode ? 'Küçült' : 'Tam Ekran'}
              </button>

              {hud.phase !== 'TITLE' && (
                <button
                  type="button"
                  onClick={openRestartConfirm}
                  className="hidden sm:inline-flex items-center px-2.5 py-1.5 min-h-[44px] border-2 border-[#B94C20] bg-[#141426] text-[#FFF1C1] hover:bg-[#B94C20] font-pixel text-xs cursor-pointer whitespace-nowrap"
                >
                  Sıfırla
                </button>
              )}

              {(consoleEngaged || expandedMode) && (
                <button
                  type="button"
                  onClick={handleExitConsole}
                  aria-label="Oyun konsolundan çık"
                  className="px-2.5 py-1.5 min-h-[44px] border-2 border-[#FFF1C1]/70 bg-[#141426] text-[#FFF1C1] hover:bg-[#B94C20] font-pixel text-xs cursor-pointer whitespace-nowrap"
                >
                  ✕ Çık
                </button>
              )}
            </div>
          </div>

          {/* Accessible HTML Game HUD */}
          <div
            aria-label="Oyun durum paneli"
            className={`game-hud-strip grid grid-cols-2 lg:grid-cols-4 gap-2 bg-[#141426] border-2 border-[#6488FF] p-2 sm:p-3 mb-1.5 text-xs shrink-0 ${
              expandedMode ? 'hidden sm:grid' : ''
            }`}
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
              <div
                className="flex flex-wrap items-center gap-1.5 mt-1"
                aria-label={
                  hud.difficultyMode === 'easy'
                    ? 'Kolay Mod: Sınırsız deneme'
                    : `Kalan can: ${hud.lives} / 3`
                }
              >
                {hud.difficultyMode === 'easy' ? (
                  <span className="font-hud text-[9px] px-1.5 py-0.5 border border-[#74D378] bg-[#1B4D20] text-[#74D378]">
                    ∞ KOLAY MOD
                  </span>
                ) : (
                  <div className="flex items-center gap-0.5">
                    {[0, 1, 2].map((i) => (
                      <span key={i} className={i < hud.lives ? 'opacity-100' : 'opacity-25'}>
                        <PixelIcon kind="heart" className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </span>
                    ))}
                  </div>
                )}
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

          {/* Short Dismissible Interactive Tutorial Card (First-Time Student Onboarding) */}
          {showTutorial && (
            <section
              data-testid="game-tutorial-card"
              aria-label="Hızlı oyun rehberi"
              className="game-tutorial-card mb-1.5 bg-[#192347] border-2 border-[#FFD34E] px-3 py-2 text-xs text-[#FFF1C1] flex flex-col sm:flex-row sm:items-center justify-between gap-2 shrink-0"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 sm:gap-3 font-body text-[11px] leading-snug">
                <span>
                  <strong className="text-[#FFD34E]">1. Hareket & Zıpla:</strong> Joystick (◀ ▶ ▲) veya A/D + Space
                </span>
                <span>
                  <strong className="text-[#74D378]">2. Etkileşim:</strong> NPC ve terminallerde <strong>AÇ</strong> / <strong>E</strong>
                </span>
                <span>
                  <strong className="text-[#89A7FF]">3. Hedef:</strong> 4 modülü topla → Kendi mikro oyununu oyna!
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowTutorial(false)}
                className="px-3 py-1.5 min-h-[40px] border-2 border-[#FFD34E] bg-[#141426] text-[#FFD34E] hover:bg-[#FFD34E] hover:text-[#141426] font-pixel text-xs cursor-pointer whitespace-nowrap self-end sm:self-center shrink-0"
              >
                Anladım
              </button>
            </section>
          )}

          {/* Permanent 'Şimdi Ne Yapmalıyım?' Objective Bar (Never hidden by 4s status banner) */}
          <div
            data-testid="persistent-objective-bar"
            className="game-objective-bar mb-1.5 min-h-[30px] flex flex-wrap items-center justify-between gap-1.5 bg-[#141426] border-2 border-[#6488FF]/60 px-2.5 py-1 font-body text-[11px] sm:text-xs text-[#FFF1C1] shrink-0"
          >
            <span className="leading-snug font-medium">{persistentObjective}</span>
            {hud.selectedGoal && (
              <span className="font-hud text-[8px] sm:text-[9px] text-[#FFD34E] whitespace-nowrap">
                {hud.selectedGoal === 'flag' ? 'BAYRAK' : '3 YILDIZ'}
                {hud.selectedTheme ? ` · ${hud.selectedTheme === 'day' ? 'GÜNDÜZ' : 'GECE'}` : ''}
                {hud.routesV2Enabled && hud.selectedRoute
                  ? ` · ${hud.selectedRoute === 'elevated' ? 'YÜKSELEN' : 'KLASİK'}`
                  : ''}
              </span>
            )}
          </div>

          {/* Dedicated Temporary Event Banner (Separate from permanent objective) */}
          {hud.statusBanner && (
            <div
              data-testid="game-status-toast"
              aria-live="polite"
              className="game-status-toast mb-1.5 bg-[#243F89] border-2 border-[#FFD34E] px-2.5 py-1 font-body text-[11px] sm:text-xs text-[#FFF1C1] shrink-0"
            >
              {hud.statusBanner}
            </div>
          )}

          {/* 16:9 Canvas Viewport */}
          <div className="flex-1 min-h-0 flex items-center justify-center w-full">
            <div className="game-canvas-shell relative w-full aspect-[16/9] max-h-[52dvh] sm:max-h-[60dvh] mx-auto bg-[#090914] border-4 border-[#090914] overflow-hidden shadow-[0_6px_0_#06060F]">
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
                      onClick={() => engageAndStart(false, 'normal')}
                      className="pixel-btn pixel-btn-gold text-xs sm:text-base"
                    >
                      <PixelIcon kind="play" className="w-4 h-4" />
                      <span>OYUNU BAŞLAT</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => engageAndStart(false, 'easy')}
                      className="pixel-btn pixel-btn-green text-xs sm:text-sm"
                    >
                      <span>∞ KOLAY MOD</span>
                    </button>
                  </div>
                  <p className="mt-2 font-body text-[10px] sm:text-[11px] text-[#89A7FF]">
                    Telefonda sanal joystick · Klavye: A/D, Space, E · Kolay Mod: sınırsız deneme
                  </p>
                </div>
              )}

              {/* LEVEL TRANSITION OVERLAY */}
              {hud.phase === 'LEVEL_TRANSITION' && (
                <div className="absolute inset-0 bg-[#141426]/95 flex flex-col items-center justify-center p-4 text-center">
                  <CartridgeIcon
                    stage={earnedCount >= 4 ? 3 : earnedCount >= 2 ? 2 : 1}
                    className="w-10 h-10 sm:w-12 sm:h-12 mb-2"
                  />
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
                  <p className="font-pixel text-2xl sm:text-3xl font-bold text-[#FFD34E]">
                    DURAKLATILDI
                  </p>
                  <div className="mt-3 flex flex-wrap justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        retroAudio.unlock();
                        setConsoleEngaged(true);
                        engineRef.current?.resume();
                        focusConsoleDesktopOnly();
                      }}
                      className="pixel-btn pixel-btn-gold text-xs sm:text-sm"
                    >
                      Devam Et
                    </button>
                    <button
                      type="button"
                      onClick={openRestartConfirm}
                      className="pixel-btn pixel-btn-brick text-xs sm:text-sm"
                    >
                      Sıfırla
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
                      onClick={() => engageAndStart(expandedMode, 'normal')}
                      className="pixel-btn pixel-btn-gold text-xs sm:text-sm"
                    >
                      TEKRAR DENE
                    </button>
                    <button
                      type="button"
                      onClick={() => engageAndStart(expandedMode, 'easy')}
                      className="pixel-btn pixel-btn-green text-xs sm:text-sm"
                    >
                      ∞ KOLAY MODDA DENE
                    </button>
                    <a
                      href="#muracaat"
                      onClick={handleExitToSection('muracaat')}
                      className="pixel-btn pixel-btn-cream text-xs sm:text-sm"
                    >
                      MÜRACAAT BİLGİLERİ
                    </a>
                  </div>
                </div>
              )}

              {/* Landscape-only compact floating interact pill over bottom center of canvas */}
              {interactShortLabel && (hud.phase === 'PLAYING' || hud.phase === 'MICRO_GAME') && (
                <button
                  type="button"
                  onClick={() => {
                    retroAudio.unlock();
                    triggerHaptic(16);
                    engineRef.current?.triggerInteract();
                  }}
                  className="game-landscape-interact hidden absolute bottom-3 left-1/2 -translate-x-1/2 z-20 items-center gap-1.5 px-3.5 py-2 bg-[#2E7D32] text-white border-2 border-[#FFD34E] font-pixel text-xs font-bold shadow-[0_3px_0_#090914] cursor-pointer"
                >
                  <span>▶ {interactShortLabel} — AÇ</span>
                </button>
              )}
            </div>
          </div>

          {/* Fixed-height contextual interaction banner slot (prevents canvas jumping on mobile!) */}
          <div className="game-interact-slot mt-2 min-h-[42px] flex items-center justify-center shrink-0">
            {interactShortLabel && (hud.phase === 'PLAYING' || hud.phase === 'MICRO_GAME') ? (
              <button
                type="button"
                onClick={() => {
                  retroAudio.unlock();
                  triggerHaptic(16);
                  engineRef.current?.triggerInteract();
                }}
                className="w-full pixel-btn pixel-btn-green text-xs sm:text-sm py-2 ring-2 ring-[#FFD34E]"
              >
                ▶ {interactShortLabel} — DOKUN / AÇ
              </button>
            ) : (
              <p className="font-body text-[11px] text-[#89A7FF]/80 text-center">
                <span className="lg:hidden">
                  Sol joystick ile yürü · Sağ tuşlarla zıpla veya etkileşime geç
                </span>
                <span className="hidden lg:inline">
                  Klavye: A/D veya ←/→ · Zıpla: Space/W/↑ · Etkileşim: E · Duraklat: P · Çık: Esc
                </span>
              </p>
            )}
          </div>

          {/* Centered Viewport Modal for NPC / Terminal Dialogs */}
          {hud.phase === 'DIALOG' && hud.dialog && (
            <div className="fixed inset-0 z-[110] bg-[#141426]/82 flex items-center justify-center p-4 overflow-y-auto">
              <div
                ref={dialogBoxRef}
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
                    className="px-3 py-1.5 min-h-[44px] border-2 border-[#FFF1C1] bg-[#1E1E38] text-xs font-pixel text-white cursor-pointer shrink-0"
                  >
                    Kapat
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
                        onClick={() => {
                          retroAudio.unlock();
                          triggerHaptic(14);
                          engineRef.current?.selectDialogOption(choice.id);
                        }}
                        className={`w-full text-left p-3 min-h-[56px] border-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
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
                      Devam Et
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Centered Restart Confirmation Modal */}
          {confirmRestart && (
            <div className="fixed inset-0 z-[110] bg-[#141426]/82 flex items-center justify-center p-4">
              <div
                ref={restartBoxRef}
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
                      wasPlayingBeforeRestartRef.current = false;
                      engageAndStart(expandedMode);
                    }}
                    className="pixel-btn pixel-btn-brick text-xs"
                  >
                    Evet, Sıfırla
                  </button>
                  <button
                    type="button"
                    onClick={cancelRestartConfirm}
                    className="pixel-btn pixel-btn-cream text-xs"
                  >
                    Vazgeç
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* GAME READY Results Modal */}
          {hud.phase === 'COMPLETE' && (
            <div className="fixed inset-0 z-[110] bg-[#141426]/88 flex items-center justify-center p-4 overflow-y-auto">
              <div
                role="dialog"
                aria-modal="true"
                aria-label="Oyun tamamlandı sonuç ekranı"
                className="relative w-full max-w-xl pixel-box-gold bg-[#141426] p-4 sm:p-6 text-center max-h-[92dvh] overflow-y-auto"
              >
                <button
                  type="button"
                  onClick={handleExitConsole}
                  aria-label="Sonuç ekranını kapat"
                  className="absolute top-3 right-3 px-2.5 py-1 min-h-[36px] border-2 border-[#FFF1C1]/70 bg-[#1E1E38] font-pixel text-xs text-white hover:border-[#FFD34E] cursor-pointer"
                >
                  ✕ Kapat
                </button>
                <div className="flex justify-center mb-2">
                  <CartridgeIcon stage={3} className="w-12 h-12" />
                </div>
                <p className="font-hud text-[9px] sm:text-[10px] text-[#74D378]">
                  4/4 MODÜL · MİKRO OYUN TAMAMLANDI
                </p>
                <h4 className="mt-1 font-pixel text-3xl sm:text-4xl font-bold text-[#FFD34E]">
                  GAME READY!
                </h4>

                <div
                  className={`mt-3 grid grid-cols-2 ${
                    hud.routesV2Enabled ? 'sm:grid-cols-5' : 'sm:grid-cols-4'
                  } gap-2 text-left bg-[#1E1E38] border-2 border-[#6488FF] p-3 font-body text-xs`}
                >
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
                  {hud.routesV2Enabled && (
                    <div>
                      <span className="text-[#89A7FF] block text-[10px]">ROTA</span>
                      <strong className="text-white">
                        {hud.selectedRoute === 'elevated' ? 'Yükselen' : 'Klasik'}
                      </strong>
                    </div>
                  )}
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
                  Tamamlanan modüller: FİKİR · TASARIM · KOD · TEST · Etkisizleştirilen düşman: {hud.enemiesStomped}.
                </p>
                <p className="mt-1 font-body text-[10px] text-[#89A7FF]">
                  Bu mini oyun kurgusal bir deneyimdir; kamp kabulü veya resmî değerlendirme yerine geçmez.
                </p>

                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setConsoleEngaged(true);
                      engineRef.current?.replayMicroGame();
                      focusConsoleDesktopOnly();
                    }}
                    className="pixel-btn pixel-btn-gold text-xs sm:text-sm w-full sm:w-auto"
                  >
                    MİKRO OYUNU TEKRAR OYNA
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConsoleEngaged(true);
                      engineRef.current?.retryDesignChoices();
                      focusConsoleDesktopOnly();
                    }}
                    className="pixel-btn pixel-btn-night text-xs sm:text-sm w-full sm:w-auto"
                  >
                    YENİ TASARIM DENE
                  </button>
                  <button
                    type="button"
                    onClick={() => engageAndStart(expandedMode)}
                    className="pixel-btn pixel-btn-brick text-xs sm:text-sm w-full sm:w-auto"
                  >
                    MACERA BAŞTAN
                  </button>
                  <a
                    href="#training"
                    onClick={handleExitToSection('training')}
                    className="pixel-btn pixel-btn-cream text-xs sm:text-sm w-full sm:w-auto"
                  >
                    ETKİNLİĞİ KEŞFET
                  </a>
                  <a
                    href="#muracaat"
                    onClick={handleExitToSection('muracaat')}
                    className="pixel-btn pixel-btn-green text-xs sm:text-sm w-full sm:w-auto"
                  >
                    MÜRACAAT BİLGİLERİ
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* Retro Handheld Controller Deck — Circular Analog-Feel Thumbstick + Staggered Round A/B Arcade Buttons */}
          <div
            data-testid="game-touch-deck"
            data-handedness={leftHanded ? 'left' : 'right'}
            className={`game-touch-deck touch-pad-zone mt-2 px-3 py-3 sm:px-5 sm:py-3.5 bg-[#131325] border-2 border-[#2A335C] flex items-center justify-between gap-4 select-none shrink-0 ${
              leftHanded ? 'flex-row-reverse' : ''
            }`}
          >
            {/* Left Thumb: Precision Circular Recessed Arcade Joystick */}
            <div className="flex flex-col items-center gap-1.5">
              <div
                ref={joystickRef}
                role="slider"
                tabIndex={0}
                aria-label="Sanal joystick — sola, sağa veya zıplamak için yukarı kaydır"
                aria-valuemin={-1}
                aria-valuemax={1}
                aria-valuenow={activeTouches.left ? -1 : activeTouches.right ? 1 : 0}
                onContextMenu={(e) => e.preventDefault()}
                onPointerDown={handleJoystickPointerDown}
                onPointerMove={handleJoystickPointerMove}
                onPointerUp={(e) => releaseJoystick(e.pointerId)}
                onPointerCancel={(e) => releaseJoystick(e.pointerId)}
                onLostPointerCapture={(e) => releaseJoystick(e.pointerId)}
                className={`touch-pad-zone relative w-[120px] h-[120px] sm:w-[112px] sm:h-[112px] rounded-full bg-[#090914] border-[3px] flex items-center justify-center cursor-grab active:cursor-grabbing shadow-[inset_0_6px_14px_rgba(0,0,0,0.85),0_3px_0_#05050C] ${
                  activeTouches.left || activeTouches.right || joystickJumpActive
                    ? 'border-[#FFD34E]'
                    : 'border-[#3E4E88]'
                }`}
              >
                {/* Directional Perimeter Rim Glow (Up / Left / Right — downward disabled) */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute top-0 inset-x-4 h-2 rounded-b-full transition-opacity duration-75 ${
                    joystickJumpActive ? 'bg-[#FFD34E] opacity-100' : 'bg-[#6488FF] opacity-20'
                  }`}
                />
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute left-0 inset-y-4 w-2 rounded-r-full transition-opacity duration-75 ${
                    activeTouches.left ? 'bg-[#FFD34E] opacity-100' : 'bg-[#6488FF] opacity-20'
                  }`}
                />
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute right-0 inset-y-4 w-2 rounded-l-full transition-opacity duration-75 ${
                    activeTouches.right ? 'bg-[#FFD34E] opacity-100' : 'bg-[#6488FF] opacity-20'
                  }`}
                />

                {/* Recessed Inner Socket Ring + Upper T-Track Guide (Left / Right / Up only) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute w-[76px] h-[76px] sm:w-[70px] sm:h-[70px] rounded-full border border-[#FFF1C1]/12 bg-[#111124]/70"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-4 h-[2px] bg-[#FFF1C1]/10"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-4 bottom-1/2 w-[2px] bg-[#FFF1C1]/12"
                />

                {/* Outer Bezel Direction Arrows (Up = Jump, Left, Right; no Down arrow) */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute top-1.5 text-[10px] font-bold leading-none ${
                    joystickJumpActive ? 'text-[#FFD34E]' : 'text-[#FFF1C1]/45'
                  }`}
                >
                  ▲
                </span>
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute left-2.5 text-[11px] font-bold leading-none ${
                    activeTouches.left ? 'text-[#FFD34E]' : 'text-[#FFF1C1]/40'
                  }`}
                >
                  ◀
                </span>
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute right-2.5 text-[11px] font-bold leading-none ${
                    activeTouches.right ? 'text-[#FFD34E]' : 'text-[#FFF1C1]/40'
                  }`}
                >
                  ▶
                </span>

                {/* Tactile Concave Thumbstick Cap — 0ms latency while dragging, smooth spring on release */}
                <div
                  data-testid="joystick-knob"
                  data-knob-x={Math.round(joystickKnob.x)}
                  data-knob-y={Math.round(joystickKnob.y)}
                  aria-hidden="true"
                  style={{
                    transform: `translate3d(${joystickKnob.x}px, ${joystickKnob.y}px, 0)`,
                    transition: joystickActive
                      ? 'none'
                      : 'transform 140ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  className={`pointer-events-none relative w-[52px] h-[52px] sm:w-[48px] sm:h-[48px] rounded-full border-[3px] flex items-center justify-center shadow-[0_5px_0_#05050C,0_8px_14px_rgba(0,0,0,0.6)] ${
                    activeTouches.left || activeTouches.right || joystickJumpActive
                      ? 'bg-[#2B4394] border-[#FFD34E]'
                      : 'bg-[#232645] border-[#89A7FF]'
                  }`}
                >
                  {/* Concave Inner Grip Ring */}
                  <span
                    className={`w-7 h-7 rounded-full border-2 flex items-center justify-center shadow-[inset_0_2px_4px_rgba(0,0,0,0.65)] ${
                      activeTouches.left || activeTouches.right || joystickJumpActive
                        ? 'bg-[#1B2B66] border-[#FFD34E]/80'
                        : 'bg-[#171932] border-[#FFF1C1]/25'
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        activeTouches.left || activeTouches.right || joystickJumpActive
                          ? 'bg-[#FFD34E]'
                          : 'bg-[#89A7FF]/60'
                      }`}
                    />
                  </span>
                </div>
              </div>

              <span className="game-deck-caption font-hud text-[8px] tracking-wider tabular-nums text-[#89A7FF]">
                {activeTouches.left && joystickJumpActive
                  ? '◀ ▲ SOL + ZIPLA'
                  : activeTouches.right && joystickJumpActive
                    ? 'SAĞ + ZIPLA ▲ ▶'
                    : joystickJumpActive
                      ? '▲ ZIPLA'
                      : activeTouches.left
                        ? '◀ SOL'
                        : activeTouches.right
                          ? 'SAĞ ▶'
                          : 'SOL · SAĞ · ▲ ZIPLA'}
              </span>
            </div>

            {/* Center Console Speaker Grille + Left-Handed Ergonomic Toggle */}
            <div className="flex flex-col items-center gap-2">
              <div
                aria-hidden="true"
                className="hidden sm:flex gap-1.5 opacity-45"
              >
                <span className="w-1.5 h-6 rounded-full bg-[#090914] border border-[#FFF1C1]/15 -rotate-12" />
                <span className="w-1.5 h-6 rounded-full bg-[#090914] border border-[#FFF1C1]/15 -rotate-12" />
                <span className="w-1.5 h-6 rounded-full bg-[#090914] border border-[#FFF1C1]/15 -rotate-12" />
                <span className="w-1.5 h-6 rounded-full bg-[#090914] border border-[#FFF1C1]/15 -rotate-12" />
              </div>
              <button
                type="button"
                onClick={() => setLeftHanded((prev) => !prev)}
                aria-pressed={leftHanded}
                aria-label="Solak düzeni aç veya kapat (joystick ve aksiyon tuşlarının yerini değiştirir)"
                className={`px-2 py-1.5 min-h-[44px] border-2 font-hud text-[8px] sm:text-[9px] tracking-wider cursor-pointer whitespace-nowrap ${
                  leftHanded
                    ? 'border-[#FFD34E] bg-[#243F89] text-[#FFD34E]'
                    : 'border-[#FFF1C1]/30 bg-[#141426] text-[#89A7FF] hover:border-[#FFD34E]'
                }`}
              >
                ⇄ {leftHanded ? 'SOLAK AÇIK' : 'SOLAK DÜZEN'}
              </button>
            </div>

            {/* Right Thumb: Authentic Staggered Round Arcade B (AÇ) & A (ZIPLA) Action Cluster */}
            <div
              className="touch-pad-zone flex items-end gap-3 sm:gap-4"
              role="group"
              aria-label="Aksiyon düğmeleri"
            >
              {/* B Button — Interact (Lower-left diagonal thumb rest) */}
              <div className="flex flex-col items-center gap-1.5 translate-y-1">
                <button
                  type="button"
                  aria-label="NPC veya terminal ile etkileşim"
                  {...bindActionTouch('interact')}
                  className={`touch-pad-btn w-[68px] h-[68px] sm:w-[64px] sm:h-[64px] rounded-full border-[3px] flex flex-col items-center justify-center cursor-pointer leading-none ${
                    activeTouches.interact
                      ? 'bg-[#74D378] text-[#141426] border-white translate-y-[4px] shadow-[0_1px_0_#0A2910]'
                      : hud.interactHint
                        ? 'bg-[#2E7D32] text-white border-[#FFD34E] ring-4 ring-[#FFD34E]/60 shadow-[0_5px_0_#133B16]'
                        : 'bg-[#235F27] text-[#E6F8E8] border-[#74D378] shadow-[0_5px_0_#0E2E11]'
                  }`}
                >
                  <span className="font-pixel font-bold text-lg">AÇ</span>
                  <span className="font-hud text-[7px] opacity-80 mt-0.5">E</span>
                </button>
                <span className="game-deck-caption font-hud text-[8px] text-[#74D378] tracking-wider">
                  ETKİLEŞİM
                </span>
              </div>

              {/* A Button — Jump (Primary upper-right thumb button) */}
              <div className="flex flex-col items-center gap-1.5 -translate-y-1.5">
                <button
                  type="button"
                  aria-label="Zıpla"
                  {...bindActionTouch('jump')}
                  className={`touch-pad-btn w-[82px] h-[82px] sm:w-[76px] sm:h-[76px] rounded-full border-[3px] flex flex-col items-center justify-center cursor-pointer leading-none ${
                    activeTouches.jump
                      ? 'bg-[#FFF1C1] text-[#141426] border-white translate-y-[4px] shadow-[0_1px_0_#7A5400]'
                      : 'bg-[#FFD34E] text-[#141426] border-[#FFF5D1] shadow-[0_6px_0_#9B6E00]'
                  }`}
                >
                  <span className="font-pixel font-bold text-2xl leading-none">▲</span>
                  <span className="font-pixel font-bold text-sm mt-0.5">ZIPLA</span>
                </button>
                <span className="game-deck-caption font-hud text-[8px] text-[#FFD34E] tracking-wider">
                  A · ZIPLA
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
  );
}

export default BonusGame;
