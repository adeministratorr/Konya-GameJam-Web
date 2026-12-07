import React, { StrictMode } from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, fireEvent, waitFor, cleanup } from '@testing-library/react';
import App from '../../App';
import { GameSection } from '../GameSection';
import { BonusGame } from '../BonusGame';
import { RetroAudioManager } from '../../game/audio';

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

function createFakeAudioContext() {
  const makeGainParam = () => {
    const param = {
      value: 1,
      setValueAtTime: vi.fn((v: number) => {
        param.value = v;
      }),
      linearRampToValueAtTime: vi.fn((v: number) => {
        param.value = v;
      }),
      exponentialRampToValueAtTime: vi.fn((v: number) => {
        param.value = v;
      }),
      cancelScheduledValues: vi.fn(),
    };
    return param;
  };

  const gainParam = makeGainParam();
  let gainCount = 0;

  const fakeCtx = {
    state: 'running' as AudioContextState,
    currentTime: 0,
    sampleRate: 22050,
    destination: {},
    onstatechange: null as (() => void) | null,
    resume: vi.fn(async () => {
      fakeCtx.state = 'running';
    }),
    suspend: vi.fn(async () => {
      fakeCtx.state = 'suspended';
    }),
    createGain: vi.fn(() => {
      gainCount += 1;
      return {
        gain: gainCount === 1 ? gainParam : makeGainParam(),
        connect: vi.fn(),
      };
    }),
    createDynamicsCompressor: vi.fn(() => ({
      threshold: { setValueAtTime: vi.fn() },
      knee: { setValueAtTime: vi.fn() },
      ratio: { setValueAtTime: vi.fn() },
      attack: { setValueAtTime: vi.fn() },
      release: { setValueAtTime: vi.fn() },
      connect: vi.fn(),
    })),
    createOscillator: vi.fn(() => ({
      type: 'square',
      frequency: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
    })),
    createBuffer: vi.fn(() => ({
      getChannelData: () => new Float32Array(16),
    })),
    createBufferSource: vi.fn(() => ({
      buffer: null,
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
    })),
    createBiquadFilter: vi.fn(() => ({
      type: 'highpass',
      frequency: { setValueAtTime: vi.fn() },
      connect: vi.fn(),
    })),
  };

  return { fakeCtx, gainParam };
}

afterEach(() => {
  cleanup();
  sessionStorage.clear();
  localStorage.clear();
  window.history.replaceState(null, '', '/');
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('v4 Regressions — R-03 (Persistent #play), R-04 (Audio replay & mute gain), R-05 (Skip-link & StrictMode)', () => {
  it('R-03: keeps the exact same single #play section DOM node across poster -> lazy BonusGame mount', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(createMockCanvasContext());

    const { getByRole } = render(
      <GameSection
        audio={{ muted: true, musicVolume: 0.4, sfxVolume: 0.6, unlocked: false, activeTrack: 'none' }}
        onToggleMute={() => {}}
      />
    );

    const initialPlayNode = document.getElementById('play');
    expect(initialPlayNode).not.toBeNull();
    expect(document.querySelectorAll('#play').length).toBe(1);

    fireEvent.click(getByRole('button', { name: /OYUNU BAŞLAT/i }));

    await waitFor(() => {
      expect(getByRole('slider', { name: /Sanal joystick/i })).toBeTruthy();
    });

    // Exact same #play section reference must persist so App's IntersectionObserver never detaches!
    expect(document.querySelectorAll('#play').length).toBe(1);
    expect(document.getElementById('play')).toBe(initialPlayNode);
  });

  it('R-04: silences masterGain immediately on mute and suspends site music during intro replay without altering muted preference', () => {
    const { fakeCtx, gainParam } = createFakeAudioContext();
    function FakeAudioContext() {
      return fakeCtx;
    }
    vi.stubGlobal('AudioContext', FakeAudioContext);

    const manager = new RetroAudioManager();
    manager.unlock();
    expect(manager.getSettings().activeTrack).toBe('site_overworld');
    expect(manager.getSettings().muted).toBe(false);

    // Master mute must zero masterGain immediately so active notes/SFX do not bleed
    manager.setMuted(true);
    expect(gainParam.value).toBeLessThanOrEqual(0.001);

    // Unmuting restores gain
    manager.setMuted(false);
    expect(gainParam.value).toBeGreaterThan(0.5);

    // Replay intro suspension must stop track without mutating user's muted=false preference
    (manager as unknown as { setIntroSuspended?: (v: boolean) => void }).setIntroSuspended?.(true);
    expect(manager.getSettings().activeTrack).toBe('none');
    expect(manager.getSettings().muted).toBe(false);

    (manager as unknown as { setIntroSuspended?: (v: boolean) => void }).setIntroSuspended?.(false);
    expect(manager.getSettings().activeTrack).toBe('site_overworld');

    manager.destroy();
  });

  it('R-05a: keeps skip-link non-focusable/inert while IntroScreen modal is visible', () => {
    const { container } = render(<App />);
    const skipLink = container.querySelector('.skip-link') as HTMLAnchorElement | null;
    expect(skipLink).not.toBeNull();

    const insideInert = Boolean(skipLink?.closest('[inert]'));
    const hiddenOrNegativeTab =
      skipLink?.getAttribute('aria-hidden') === 'true' || skipLink?.tabIndex === -1;

    expect(insideInert || hiddenOrNegativeTab).toBe(true);
  });

  it('R-05b: autoStart starts gameplay reliably even under React StrictMode double-mount', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(createMockCanvasContext());

    const { queryByRole } = render(
      <StrictMode>
        <BonusGame
          autoStart
          audio={{ muted: true, musicVolume: 0.4, sfxVolume: 0.6, unlocked: false, activeTrack: 'none' }}
          onToggleMute={() => {}}
        />
      </StrictMode>
    );

    // Under StrictMode double-effect, engine must NOT get stuck on TITLE overlay
    await waitFor(() => {
      expect(queryByRole('button', { name: /OYUNU BAŞLAT/i })).toBeNull();
    });
  });
});
