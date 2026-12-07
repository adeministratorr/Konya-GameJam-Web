import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GameJamQuestEngine } from '../engine';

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

describe('GameJamQuestEngine guards, dialogs & keyboard scoping (TECH-04 / T04 / T07 / T09)', () => {
  let rafCallbacks: Map<number, FrameRequestCallback>;
  let nextRafId: number;
  let rafSpy: ReturnType<typeof vi.spyOn>;
  let cafSpy: ReturnType<typeof vi.spyOn>;
  let fakeNow: number;
  let nowSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    rafCallbacks = new Map();
    nextRafId = 1;
    fakeNow = 1000;
    nowSpy = vi.spyOn(performance, 'now').mockImplementation(() => fakeNow);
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
    nowSpy.mockRestore();
    rafSpy.mockRestore();
    cafSpy.mockRestore();
  });

  function stepFrames(count: number) {
    for (let i = 0; i < count; i++) {
      const entries = Array.from(rafCallbacks.entries());
      if (entries.length === 0) break;
      const [id, cb] = entries[0];
      rafCallbacks.delete(id);
      fakeNow += 16.7;
      cb(fakeNow);
    }
  }

  it('does not hijack Space or Arrow keys when console is not engaged (T04)', () => {
    const canvas = createMockCanvas();
    const engine = new GameJamQuestEngine(canvas, () => {}, () => {});

    // On TITLE, not engaged -> dispatching Space/ArrowRight must NOT call preventDefault
    const spaceEvent = new KeyboardEvent('keydown', { code: 'Space', cancelable: true });
    window.dispatchEvent(spaceEvent);
    expect(spaceEvent.defaultPrevented).toBe(false);

    const arrowEvent = new KeyboardEvent('keydown', { code: 'ArrowDown', cancelable: true });
    window.dispatchEvent(arrowEvent);
    expect(arrowEvent.defaultPrevented).toBe(false);

    engine.destroy();
  });

  it('locks WORLD 1-1 exit when FİKİR module or goal selection is missing and shows clear banner (T07)', () => {
    const canvas = createMockCanvas();
    const engine = new GameJamQuestEngine(canvas, () => {}, () => {});
    engine.startNewGame();

    // Advance straight right with periodic jumps to clear gap and enemies without hitting ? block or terminal
    engine.setVirtualControl('right', true);
    for (let step = 0; step < 520; step++) {
      const jumpNow = step % 42 === 10;
      engine.setVirtualControl('jump', jumpNow);
      stepFrames(1);
    }
    engine.setVirtualControl('right', false);
    engine.setVirtualControl('jump', false);

    // Must still remain in world_1_1 (never skipped to world_1_2 without FİKİR + goal)
    const snap = engine.getSnapshot();
    expect(snap.levelId).toBe('world_1_1');
    expect(snap.modules.idea).toBe(false);

    engine.destroy();
  });

  it('pauses cleanly on Escape and calls onExitConsole, then stops capturing keyboard', () => {
    const canvas = createMockCanvas();
    const onExit = vi.fn();
    const engine = new GameJamQuestEngine(canvas, () => {}, onExit);
    engine.startNewGame();
    expect(engine.getSnapshot().phase).toBe('PLAYING');

    const escEvent = new KeyboardEvent('keydown', { code: 'Escape', cancelable: true });
    window.dispatchEvent(escEvent);

    expect(onExit).toHaveBeenCalledTimes(1);
    expect(engine.getSnapshot().phase).toBe('PAUSED');
    expect(engine.isLoopRunning()).toBe(false);

    // After exit, Space key must no longer be prevented
    const spaceEvent = new KeyboardEvent('keydown', { code: 'Space', cancelable: true });
    window.dispatchEvent(spaceEvent);
    expect(spaceEvent.defaultPrevented).toBe(false);

    engine.destroy();
  });
});
