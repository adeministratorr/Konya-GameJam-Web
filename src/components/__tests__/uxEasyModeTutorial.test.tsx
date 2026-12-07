import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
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

describe('Step 4 UX — Easy Mode, Short Tutorial, Permanent Objective Bar & Left-Handed Layout', () => {
  it('Easy Mode grants unlimited attempts and soft checkpoint respawn, while Normal Mode still enters GAME_OVER after 3 hits', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(createMockCanvasContext());
    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 270;

    const engine = new GameJamQuestEngine(
      canvas,
      () => {},
      () => {}
    );
    const internal = engine as unknown as {
      player: { x: number; y: number; vx: number; vy: number; invulnTimer: number };
      progress: { checkpointX: number; checkpointY: number };
      handlePlayerDamage: (isPit: boolean) => void;
    };

    // 1. Easy Mode: unlimited attempts & checkpoint return
    engine.setDifficultyMode('easy');
    engine.startNewGame();
    expect(engine.getSnapshot().difficultyMode).toBe('easy');

    internal.progress.checkpointX = 128;
    internal.progress.checkpointY = 144;
    for (let i = 0; i < 6; i++) {
      internal.player.x = 240;
      internal.player.y = 300;
      internal.handlePlayerDamage(i % 2 === 0);
      const snap = engine.getSnapshot();
      expect(snap.phase).toBe('PLAYING');
      expect(snap.lives).toBe(3);
      expect(internal.player.x).toBe(128);
      expect(internal.player.y).toBe(144);
      expect(internal.player.invulnTimer).toBeGreaterThanOrEqual(2.0);
    }

    // 2. Normal Mode: 3 hits still produce GAME_OVER as before
    engine.setDifficultyMode('normal');
    engine.startNewGame();
    expect(engine.getSnapshot().difficultyMode).toBe('normal');
    internal.handlePlayerDamage(true);
    expect(engine.getSnapshot().lives).toBe(2);
    expect(engine.getSnapshot().phase).toBe('PLAYING');
    internal.handlePlayerDamage(true);
    expect(engine.getSnapshot().lives).toBe(1);
    internal.handlePlayerDamage(true);
    expect(engine.getSnapshot().lives).toBe(0);
    expect(engine.getSnapshot().phase).toBe('GAME_OVER');

    engine.destroy();
  });

  it('keeps permanent objective bar visible separately from temporary statusBanner, supports dismissible tutorial card, Easy Mode toggle & left-handed deck', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(createMockCanvasContext());

    const { getByTestId, queryByTestId, getByRole, getByText } = render(
      <BonusGame
        autoStart
        audio={{ muted: true, musicVolume: 0.4, sfxVolume: 0.6, unlocked: false, activeTrack: 'none' }}
        onToggleMute={() => {}}
      />
    );

    // 1. Both permanent objective bar AND temporary status banner render independently
    const objectiveBar = getByTestId('persistent-objective-bar');
    const statusToast = getByTestId('game-status-toast');
    expect(objectiveBar.textContent).toMatch(/Şimdi:.*\? bloğuna vur/i);
    expect(statusToast.textContent).toMatch(/WORLD 1-1/i);

    // 2. Tutorial card is visible initially, dismisses on "Anladım", and reopens via "? İpucu"
    expect(getByTestId('game-tutorial-card')).toBeTruthy();
    fireEvent.click(getByText('Anladım'));
    expect(queryByTestId('game-tutorial-card')).toBeNull();
    const hintBtn = getByRole('button', { name: /Kısa oyun ipuçlarını aç veya kapat/i });
    fireEvent.click(hintBtn);
    expect(getByTestId('game-tutorial-card')).toBeTruthy();

    // 3. Kolay Mod toggle switches aria-pressed and shows ∞ KOLAY MOD badge
    const modeBtn = getByRole('button', { name: /Normal Mod açık/i });
    expect(modeBtn.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(modeBtn);
    expect(modeBtn.getAttribute('aria-pressed')).toBe('true');
    expect(getByText('∞ KOLAY MOD')).toBeTruthy();

    // 4. Solak Düzen toggle swaps controller deck layout with flex-row-reverse
    const deck = getByTestId('game-touch-deck');
    expect(deck.getAttribute('data-handedness')).toBe('right');
    const leftBtn = getByRole('button', { name: /Solak düzeni aç veya kapat/i });
    fireEvent.click(leftBtn);
    expect(deck.getAttribute('data-handedness')).toBe('left');
    expect(deck.className).toContain('flex-row-reverse');
  });
});
