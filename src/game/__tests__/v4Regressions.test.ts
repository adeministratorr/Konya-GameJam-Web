import { describe, it, expect, vi, afterEach } from 'vitest';
import { GameJamQuestEngine } from '../engine';
import { retroAudio } from '../audio';

function createMockCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 240;
  const noop = () => {};
  const mockCtx = new Proxy(
    {
      canvas,
      fillStyle: '',
      strokeStyle: '',
      font: '',
      textAlign: 'left',
      textBaseline: 'alphabetic',
      globalAlpha: 1,
      lineWidth: 1,
      imageSmoothingEnabled: false,
      measureText: () => ({ width: 20 }),
      createLinearGradient: () => ({ addColorStop: noop }),
    } as Record<PropertyKey, unknown>,
    {
      get(target, prop) {
        if (prop in target) return target[prop];
        return noop;
      },
    }
  );
  vi.spyOn(canvas, 'getContext').mockReturnValue(mockCtx as unknown as CanvasRenderingContext2D);
  return canvas;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('v4 Regressions — R-01 (Full phase lifecycle) & R-02 (COMPLETE confetti budget)', () => {
  it('R-01: pauses LEVEL_TRANSITION on blur, hidden, offscreen, or Esc and never auto-resumes without explicit resume()', () => {
    const canvas = createMockCanvas();
    const onExit = vi.fn();
    const audioSpy = vi.spyOn(retroAudio, 'setGameAudioActive');

    const engine = new GameJamQuestEngine(canvas, () => {}, onExit);
    engine.startNewGame();

    const internal = engine as unknown as {
      triggerTransition: (next: 'world_1_2', title: string, subtitle: string) => void;
      fixedUpdate: (dt: number) => void;
    };

    internal.triggerTransition('world_1_2', 'WORLD 1-2', 'BUILD YOUR TEAM');
    expect(engine.getSnapshot().phase).toBe('LEVEL_TRANSITION');
    expect(engine.isLoopRunning()).toBe(true);

    // 1. Window blur during LEVEL_TRANSITION must pause & stop RAF
    window.dispatchEvent(new Event('blur'));
    expect(engine.getSnapshot().phase).toBe('PAUSED');
    expect(engine.isLoopRunning()).toBe(false);
    expect(audioSpy).toHaveBeenLastCalledWith(false);

    // 2. Visibility / scroll returning must NOT auto-resume without explicit user action
    engine.setVisible(false);
    engine.setVisible(true);
    expect(engine.getSnapshot().phase).toBe('PAUSED');
    expect(engine.isLoopRunning()).toBe(false);

    // 3. Explicit resume returns to LEVEL_TRANSITION and finishes cleanly to WORLD 1-2
    engine.resume();
    expect(engine.getSnapshot().phase).toBe('LEVEL_TRANSITION');
    expect(engine.isLoopRunning()).toBe(true);

    // 4. Escape during LEVEL_TRANSITION pauses transition, stops RAF, and calls onExitConsole
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', bubbles: true }));
    expect(engine.getSnapshot().phase).toBe('PAUSED');
    expect(engine.isLoopRunning()).toBe(false);
    expect(onExit).toHaveBeenCalledTimes(1);

    // 5. Explicit resume completes transition to WORLD 1-2 PLAYING
    engine.resume();
    for (let i = 0; i < 150; i++) {
      internal.fixedUpdate(1 / 60);
    }
    expect(engine.getSnapshot().phase).toBe('PLAYING');
    expect(engine.getSnapshot().levelId).toBe('world_1_2');

    engine.destroy();
  });

  it('R-02: COMPLETE confetti ends within 4 seconds and stops RAF cleanly, and spawns 0 confetti under reduced-motion', () => {
    const canvas = createMockCanvas();
    const engine = new GameJamQuestEngine(canvas, () => {}, () => {});
    engine.startNewGame();

    const internal = engine as unknown as {
      phase: string;
      confetti: unknown[];
      spawnConfetti: () => void;
      syncLoopState: () => void;
      fixedUpdate: (dt: number) => void;
    };

    // Normal motion COMPLETE
    internal.phase = 'COMPLETE';
    internal.spawnConfetti();
    internal.syncLoopState();
    expect(internal.confetti.length).toBeGreaterThan(0);
    expect(engine.isLoopRunning()).toBe(true);

    // Advance 4 seconds (240 fixed ticks)
    for (let i = 0; i < 240; i++) {
      internal.fixedUpdate(1 / 60);
    }
    internal.syncLoopState();

    expect(internal.confetti.length).toBe(0);
    expect(engine.isLoopRunning()).toBe(false);

    // Replay ("Tekrar Oyna") works cleanly afterward
    engine.startNewGame();
    expect(engine.getSnapshot().phase).toBe('PLAYING');
    expect(engine.isLoopRunning()).toBe(true);
    engine.destroy();

    // Reduced-motion COMPLETE: 0 confetti & 0 RAF immediately
    vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }));

    const rmEngine = new GameJamQuestEngine(createMockCanvas(), () => {}, () => {});
    rmEngine.startNewGame();
    const rmInternal = rmEngine as unknown as {
      phase: string;
      confetti: unknown[];
      spawnConfetti: () => void;
      syncLoopState: () => void;
    };
    rmInternal.phase = 'COMPLETE';
    rmInternal.spawnConfetti();
    rmInternal.syncLoopState();

    expect(rmInternal.confetti.length).toBe(0);
    expect(rmEngine.isLoopRunning()).toBe(false);
    rmEngine.destroy();
  });
});
