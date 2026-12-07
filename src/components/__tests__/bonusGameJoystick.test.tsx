import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, fireEvent, cleanup, act } from '@testing-library/react';
import { BonusGame } from '../BonusGame';
import { GameJamQuestEngine } from '../../game/engine';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function createMockCanvasContext(): CanvasRenderingContext2D {
  const noop = () => {};
  return new Proxy(
    {
      canvas: document.createElement('canvas'),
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
    } as unknown as CanvasRenderingContext2D,
    {
      get(target, prop) {
        if (prop in target) return (target as unknown as Record<PropertyKey, unknown>)[prop];
        return noop;
      },
    }
  );
}

describe('BonusGame virtual joystick — downward disabled & upward jump', () => {
  it('blocks downward knob travel and triggers jump on upward / diagonal drag without breaking A button hold', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(createMockCanvasContext());
    const controlSpy = vi.spyOn(GameJamQuestEngine.prototype, 'setVirtualControl');

    const { getByRole, getByTestId, getByText } = render(
      <BonusGame
        autoStart
        audio={{ muted: true, musicVolume: 0.4, sfxVolume: 0.6, unlocked: false, activeTrack: 'none' }}
        onToggleMute={() => {}}
      />
    );
    const joystick = getByRole('slider', { name: /Sanal joystick/i });
    const knob = getByTestId('joystick-knob');
    const jumpButton = getByRole('button', { name: /^Zıpla$/i });

    // Mock 120x120 joystick box centered at (160, 260)
    vi.spyOn(joystick, 'getBoundingClientRect').mockReturnValue({
      left: 100,
      top: 200,
      width: 120,
      height: 120,
      right: 220,
      bottom: 320,
      x: 100,
      y: 200,
      toJSON: () => ({}),
    });

    // 1. Push straight DOWN (clientY = 310 -> rawDy = +50)
    fireEvent.pointerDown(joystick, { pointerId: 1, clientX: 160, clientY: 310 });
    expect(Number(knob.getAttribute('data-knob-y'))).toBe(0);
    expect(controlSpy).not.toHaveBeenCalledWith('jump', true);

    // 2. Push straight UP (clientY = 220 -> rawDy = -40)
    fireEvent.pointerMove(joystick, { pointerId: 1, clientX: 160, clientY: 220 });
    expect(Number(knob.getAttribute('data-knob-y'))).toBeLessThan(0);
    expect(controlSpy).toHaveBeenCalledWith('jump', true);
    expect(getByText('▲ ZIPLA')).toBeTruthy();

    // 3. Push diagonally UP-RIGHT (clientX = 200, clientY = 220)
    fireEvent.pointerMove(joystick, { pointerId: 1, clientX: 200, clientY: 220 });
    expect(Number(knob.getAttribute('data-knob-x'))).toBeGreaterThan(0);
    expect(Number(knob.getAttribute('data-knob-y'))).toBeLessThan(0);
    expect(controlSpy).toHaveBeenCalledWith('right', true);
    expect(getByText('SAĞ + ZIPLA ▲ ▶')).toBeTruthy();

    // 4. Hold A · ZIPLA button concurrently, then release joystick -> jump must stay active
    fireEvent.pointerDown(jumpButton, { pointerId: 2, clientX: 300, clientY: 260 });
    controlSpy.mockClear();
    fireEvent.pointerUp(joystick, { pointerId: 1 });
    expect(Number(knob.getAttribute('data-knob-x'))).toBe(0);
    expect(Number(knob.getAttribute('data-knob-y'))).toBe(0);
    expect(controlSpy).toHaveBeenCalledWith('right', false);
    expect(controlSpy).toHaveBeenCalledWith('jump', true);

    // 5. Releasing A · ZIPLA button now releases jump cleanly
    fireEvent.pointerUp(jumpButton, { pointerId: 2 });
    expect(controlSpy).toHaveBeenCalledWith('jump', false);
  });

  it('dismisses GAME READY! modal and scrolls to target section when clicking ETKİNLİĞİ KEŞFET or MÜRACAAT BİLGİLERİ', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(createMockCanvasContext());

    // Create target sections in DOM
    const trainingEl = document.createElement('section');
    trainingEl.id = 'training';
    trainingEl.scrollIntoView = vi.fn();
    document.body.appendChild(trainingEl);

    const muracaatEl = document.createElement('section');
    muracaatEl.id = 'muracaat';
    muracaatEl.scrollIntoView = vi.fn();
    document.body.appendChild(muracaatEl);

    // Capture the mounted engine instance via its startNewGame call
    let mountedEngine: GameJamQuestEngine | null = null;
    const origStart = GameJamQuestEngine.prototype.startNewGame;
    vi.spyOn(GameJamQuestEngine.prototype, 'startNewGame').mockImplementation(function (
      this: GameJamQuestEngine
    ) {
      mountedEngine = this;
      return origStart.call(this);
    });

    const { getByText, queryByText } = render(
      <BonusGame
        autoStart
        initialExpanded
        audio={{ muted: true, musicVolume: 0.4, sfxVolume: 0.6, unlocked: false, activeTrack: 'none' }}
        onToggleMute={() => {}}
      />
    );

    expect(mountedEngine).not.toBeNull();
    // Simulate reaching COMPLETE state
    const internal = mountedEngine as unknown as {
      phase: string;
      emitHud: (force?: boolean) => void;
      stopLoop: () => void;
    };
    act(() => {
      internal.stopLoop();
      internal.phase = 'COMPLETE';
      internal.emitHud(true);
    });

    expect(getByText('GAME READY!')).toBeTruthy();

    // Flush scrollIntoView RAF synchronously once loop is idle
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      cb(16);
      return 1;
    });

    // Click ETKİNLİĞİ KEŞFET -> modal must disappear & body scroll restored & section scrolled
    fireEvent.click(getByText('ETKİNLİĞİ KEŞFET'));
    expect(queryByText('GAME READY!')).toBeNull();
    expect(document.body.style.overflow).toBe('');
    expect(trainingEl.scrollIntoView).toHaveBeenCalled();

    // Repeat with MÜRACAAT BİLGİLERİ
    act(() => {
      internal.phase = 'COMPLETE';
      internal.emitHud(true);
    });
    expect(getByText('GAME READY!')).toBeTruthy();

    fireEvent.click(getByText('MÜRACAAT BİLGİLERİ'));
    expect(queryByText('GAME READY!')).toBeNull();
    expect(muracaatEl.scrollIntoView).toHaveBeenCalled();

    trainingEl.remove();
    muracaatEl.remove();
  });
});
