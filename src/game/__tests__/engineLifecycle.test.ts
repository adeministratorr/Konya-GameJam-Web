import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GameJamQuestEngine } from '../engine';
import { HudSnapshot } from '../questState';

function createMockCanvas(): HTMLCanvasElement {
  const ctx = {
    save: vi.fn(),
    restore: vi.fn(),
    fillRect: vi.fn(),
    strokeRect: vi.fn(),
    clearRect: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    closePath: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    arc: vi.fn(),
    fillText: vi.fn(),
    translate: vi.fn(),
    scale: vi.fn(),
    measureText: vi.fn(() => ({ width: 20 })),
    createLinearGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    font: '',
    textAlign: 'left' as CanvasTextAlign,
    globalAlpha: 1,
    imageSmoothingEnabled: false,
  } as unknown as CanvasRenderingContext2D;

  const canvas = document.createElement('canvas');
  vi.spyOn(canvas, 'getContext').mockReturnValue(ctx);
  return canvas;
}

describe('GameJamQuestEngine RAF lifecycle & state guards (TECH-01 / T07 / T09 / T10)', () => {
  let rafCallbacks: Map<number, FrameRequestCallback>;
  let nextRafId: number;
  let rafSpy: ReturnType<typeof vi.spyOn>;
  let cafSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    rafCallbacks = new Map();
    nextRafId = 1;
    rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      const id = nextRafId++;
      rafCallbacks.set(id, cb);
      return id;
    });
    cafSpy = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((id) => {
      rafCallbacks.delete(id);
    });
  });

  afterEach(() => {
    rafSpy.mockRestore();
    cafSpy.mockRestore();
  });

  it('does not run continuous RAF on TITLE, starts on play, and stops on pause/offscreen without duplicate loops', () => {
    const snapshots: HudSnapshot[] = [];
    const canvas = createMockCanvas();
    const engine = new GameJamQuestEngine(
      canvas,
      (snap) => snapshots.push(snap),
      () => {}
    );

    // On TITLE: zero RAF loops running!
    expect(engine.getSnapshot().phase).toBe('TITLE');
    expect(engine.isLoopRunning()).toBe(false);
    expect(rafCallbacks.size).toBe(0);

    // Start game: exactly 1 RAF loop starts
    engine.startNewGame();
    expect(engine.getSnapshot().phase).toBe('PLAYING');
    expect(engine.isLoopRunning()).toBe(true);
    expect(rafCallbacks.size).toBe(1);

    // Pause: RAF immediately cancelled, 0 active callbacks
    engine.pause();
    expect(engine.getSnapshot().phase).toBe('PAUSED');
    expect(engine.isLoopRunning()).toBe(false);
    expect(rafCallbacks.size).toBe(0);

    // Resume: single idempotent RAF loop starts (never duplicated)
    engine.resume();
    expect(engine.getSnapshot().phase).toBe('PLAYING');
    expect(engine.isLoopRunning()).toBe(true);
    expect(rafCallbacks.size).toBe(1);

    // Offscreen visibility: pauses and cancels RAF
    engine.setVisible(false);
    expect(engine.getSnapshot().phase).toBe('PAUSED');
    expect(engine.isLoopRunning()).toBe(false);
    expect(rafCallbacks.size).toBe(0);

    // Coming back onscreen stays paused until user explicitly resumes (no surprise movement)
    engine.setVisible(true);
    expect(engine.getSnapshot().phase).toBe('PAUSED');
    expect(engine.isLoopRunning()).toBe(false);
    expect(rafCallbacks.size).toBe(0);

    engine.destroy();
    expect(rafCallbacks.size).toBe(0);
  });

  it('prevents physics time jump after long pause when resuming', () => {
    const canvas = createMockCanvas();
    const engine = new GameJamQuestEngine(canvas, () => {}, () => {});

    let fakeNow = 1000;
    const nowSpy = vi.spyOn(performance, 'now').mockImplementation(() => fakeNow);

    engine.startNewGame();
    const firstCb = Array.from(rafCallbacks.values())[0];
    rafCallbacks.clear();
    fakeNow = 1016;
    firstCb(fakeNow);
    const elapsedBeforePause = engine.getSnapshot().elapsedSeconds;

    engine.pause();
    // Simulate 10 full seconds elapsed while paused
    fakeNow = 11016;
    engine.resume();

    const resumedCb = Array.from(rafCallbacks.values())[0];
    rafCallbacks.clear();
    fakeNow = 11032;
    resumedCb(fakeNow);

    expect(engine.getSnapshot().elapsedSeconds).toBeLessThanOrEqual(elapsedBeforePause + 1);
    nowSpy.mockRestore();
    engine.destroy();
  });

  it('transitions to GAME_OVER on 0 lives and never reports COMPLETE', () => {
    const canvas = createMockCanvas();
    const engine = new GameJamQuestEngine(canvas, () => {}, () => {});

    let fakeNow = 0;
    const nowSpy = vi.spyOn(performance, 'now').mockImplementation(() => fakeNow);

    engine.startNewGame();
    expect(engine.getSnapshot().lives).toBe(3);

    // Hold right continuously without jumping so player hits bug / falls into pit repeatedly
    engine.setVirtualControl('right', true);
    for (let f = 0; f < 1600; f++) {
      if (engine.getSnapshot().phase === 'GAME_OVER') break;
      const entries = Array.from(rafCallbacks.entries());
      if (entries.length === 0) break;
      const [id, cb] = entries[0];
      rafCallbacks.delete(id);
      fakeNow += 16.7;
      cb(fakeNow);
    }

    const snap = engine.getSnapshot();
    expect(snap.lives).toBe(0);
    expect(snap.phase).toBe('GAME_OVER');
    expect(snap.phase).not.toBe('COMPLETE');
    expect(engine.isLoopRunning()).toBe(false);

    nowSpy.mockRestore();
    engine.destroy();
  });
});
