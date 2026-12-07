import { describe, it, expect, vi, afterEach } from 'vitest';
import { GameJamQuestEngine } from '../engine';
import { createWorld1_2, LevelDefinition, TILE_SIZE } from '../levels';
import { createMicroGameLevel } from '../microGame';
import { createPlayerBody, rectsOverlap, stepPhysics } from '../physics';
import { isRoutesV2Enabled, MicroGoal, MicroRoute, MicroTheme } from '../questState';

afterEach(() => {
  vi.restoreAllMocks();
  window.history.replaceState(null, '', '/');
});

function createMockCanvas(): HTMLCanvasElement {
  const noop = () => {};
  const ctx = new Proxy(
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
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 216;
  vi.spyOn(canvas, 'getContext').mockReturnValue(ctx);
  return canvas;
}

/**
 * Deterministic physics runner: steers player right with automatic jump when approaching
 * a wall, pit edge, or higher platform/star target, proving genuine reachability via stepPhysics.
 */
function simulateMicroTraversal(
  level: LevelDefinition,
  poweredUp: boolean
): { reachedExit: boolean; starsCollected: Set<string>; fellInPit: boolean; finalX: number; finalY: number } {
  // Neutralize enemy collisions for pure geometry reachability proof
  const safeLevel: LevelDefinition = {
    ...level,
    bugs: [],
    grid: level.grid.map((row) => [...row]),
  };
  const player = createPlayerBody(safeLevel.spawnX, safeLevel.spawnY, poweredUp);
  const starsCollected = new Set<string>();
  const dt = 1 / 60;
  let prevJumpHeld = false;
  let fellInPit = false;

  for (let frame = 0; frame < 900; frame++) {
    const pxCol = Math.floor((player.x + player.w / 2) / TILE_SIZE);
    const feetRow = Math.floor((player.y + player.h + 1) / TILE_SIZE);

    const aheadCol = Math.min(safeLevel.cols - 1, pxCol + 1);
    const ahead2Col = Math.min(safeLevel.cols - 1, pxCol + 2);
    const groundHere = safeLevel.grid[feetRow]?.[pxCol] ?? '.';
    const groundAhead = safeLevel.grid[feetRow]?.[aheadCol] ?? '.';
    const wallAhead = safeLevel.grid[Math.max(0, feetRow - 1)]?.[aheadCol] ?? '.';
    const ceilingHere =
      (safeLevel.grid[Math.max(0, feetRow - 2)]?.[pxCol] ?? '.') !== '.' ||
      (safeLevel.grid[Math.max(0, feetRow - 3)]?.[pxCol] ?? '.') !== '.';

    const ex = safeLevel.exit;
    const movingLeft = player.x > ex.x + 12;
    const stepUpAhead =
      !movingLeft &&
      pxCol < 46 &&
      !ceilingHere &&
      ((safeLevel.grid[Math.max(0, feetRow - 2)]?.[aheadCol] === 'P' &&
        safeLevel.grid[Math.max(0, feetRow - 2)]?.[pxCol] === '.') ||
        (safeLevel.grid[Math.max(0, feetRow - 2)]?.[ahead2Col] === 'P' &&
          safeLevel.grid[Math.max(0, feetRow - 2)]?.[aheadCol] === '.'));

    const pitEdge = !movingLeft && groundHere !== '.' && groundAhead === '.';
    const shouldJump = player.onGround && (pitEdge || (!movingLeft && wallAhead !== '.') || stepUpAhead);
    const jumpPressed = shouldJump && !prevJumpHeld;
    const jumpHeld = shouldJump || player.vy < 0;
    prevJumpHeld = jumpHeld;

    const ev = stepPhysics(
      player,
      safeLevel,
      { left: movingLeft, right: !movingLeft, jumpPressed, jumpHeld },
      dt
    );
    if (ev.fellInPit) {
      fellInPit = true;
      break;
    }

    for (const star of safeLevel.stars) {
      if (rectsOverlap(player.x, player.y, player.w, player.h, star.x, star.y, 12, 12)) {
        starsCollected.add(star.id);
      }
    }

    if (rectsOverlap(player.x, player.y, player.w, player.h, ex.x, ex.y - 16, 22, 48)) {
      return {
        reachedExit: true,
        starsCollected,
        fellInPit,
        finalX: player.x,
        finalY: player.y,
      };
    }
  }

  return {
    reachedExit: false,
    starsCollected,
    fellInPit,
    finalX: player.x,
    finalY: player.y,
  };
}

describe('Feature-Flagged 8-Combination Game Expansion (routesV2)', () => {
  it('defaults routesV2 feature flag to OFF and activates via ?routes=v2 URL parameter', () => {
    window.history.replaceState(null, '', '/');
    expect(isRoutesV2Enabled()).toBe(false);

    window.history.replaceState(null, '', '/?routes=v2');
    expect(isRoutesV2Enabled()).toBe(true);
  });

  it('keeps legacy 4-combination WORLD 1-2 & WORLD 1-3 behavior 100% intact when flag is OFF', () => {
    const world12Legacy = createWorld1_2(false);
    expect(world12Legacy.terminals.map((t) => t.id)).toEqual(['theme_terminal']);

    const engine = new GameJamQuestEngine(createMockCanvas(), () => {}, () => {}, { routesV2: false });
    const internal = engine as unknown as {
      progress: {
        npcsTalked: Set<string>;
        codeFragments: Set<string>;
        modules: { idea: boolean; design: boolean; code: boolean; test: boolean };
        selectedGoal: MicroGoal | null;
        selectedTheme: MicroTheme | null;
      };
      loadLevel: (id: string, reset?: boolean) => void;
      openTerminalDialog: (id: string) => void;
    };

    engine.startNewGame();
    internal.loadLevel('world_1_2', true);
    internal.progress.npcsTalked.add('designer');
    internal.progress.npcsTalked.add('artist');
    internal.progress.npcsTalked.add('programmer');
    internal.openTerminalDialog('theme_terminal');
    engine.selectDialogOption('night');

    // Legacy mode awards TASARIM immediately with Theme + 3 NPCs (no route required)
    expect(engine.getSnapshot().modules.design).toBe(true);
    expect(engine.getSnapshot().routesV2Enabled).toBe(false);

    // Legacy WORLD 1-3 bridge terminal exposes single repair button
    internal.loadLevel('world_1_3', true);
    internal.progress.codeFragments.add('frag_1');
    internal.progress.codeFragments.add('frag_2');
    internal.openTerminalDialog('bridge_terminal');
    const bridgeChoices = engine.getSnapshot().dialog?.choices ?? [];
    expect(bridgeChoices.map((c) => c.id)).toEqual(['repair_bridge']);

    engine.destroy();
  });

  it('requires Route + Theme + 3 NPCs in WORLD 1-2 and enforces safe condition choices without life loss in WORLD 1-3 when flag is ON', () => {
    const world12V2 = createWorld1_2(true);
    expect(world12V2.terminals.map((t) => t.id)).toEqual(['route_terminal', 'theme_terminal']);

    // Verify no enemy patrols near route_terminal (col 41) or theme_terminal (col 45)
    for (const term of world12V2.terminals) {
      for (const bug of world12V2.bugs) {
        expect(bug.maxX).toBeLessThan(term.x - TILE_SIZE * 4);
      }
    }

    const engine = new GameJamQuestEngine(createMockCanvas(), () => {}, () => {}, { routesV2: true });
    const internal = engine as unknown as {
      progress: {
        npcsTalked: Set<string>;
        codeFragments: Set<string>;
        modules: { idea: boolean; design: boolean; code: boolean; test: boolean };
        selectedGoal: MicroGoal | null;
      };
      level: LevelDefinition;
      loadLevel: (id: string, reset?: boolean) => void;
      openTerminalDialog: (id: string) => void;
    };

    engine.startNewGame();
    expect(engine.getSnapshot().routesV2Enabled).toBe(true);

    // WORLD 1-2: 3 NPCs + Theme alone is NOT enough when routesV2 is ON
    internal.loadLevel('world_1_2', true);
    internal.progress.npcsTalked.add('designer');
    internal.progress.npcsTalked.add('artist');
    internal.progress.npcsTalked.add('programmer');
    internal.openTerminalDialog('theme_terminal');
    engine.selectDialogOption('day');
    expect(engine.getSnapshot().modules.design).toBe(false);

    // Selecting Route now completes TASARIM module
    internal.openTerminalDialog('route_terminal');
    engine.selectDialogOption('elevated');
    expect(engine.getSnapshot().selectedRoute).toBe('elevated');
    expect(engine.getSnapshot().modules.design).toBe(true);

    // WORLD 1-3: Bridge condition choices — wrong options give educational note & ZERO life loss
    internal.loadLevel('world_1_3', true);
    internal.progress.codeFragments.add('frag_1');
    internal.progress.codeFragments.add('frag_2');
    internal.openTerminalDialog('bridge_terminal');
    expect(engine.getSnapshot().dialog?.choices?.length).toBe(3);

    engine.selectDialogOption('bridge_cond_wrong_zero');
    expect(engine.getSnapshot().lives).toBe(3);
    expect(engine.getSnapshot().bridgeFixed).toBe(false);
    expect(engine.getSnapshot().dialog?.note).toMatch(/Can kaybı yok/i);

    engine.selectDialogOption('bridge_cond_correct');
    expect(engine.getSnapshot().bridgeFixed).toBe(true);
    expect(internal.level.grid[11][22]).toBe('B');

    // WORLD 1-3: Gate condition choices — wrong option costs ZERO lives; correct opens gate & awards KOD
    internal.progress.codeFragments.add('frag_3');
    internal.openTerminalDialog('gate_terminal');
    engine.selectDialogOption('gate_cond_wrong_false');
    expect(engine.getSnapshot().lives).toBe(3);
    expect(engine.getSnapshot().gateOpen).toBe(false);

    engine.selectDialogOption('gate_cond_correct');
    expect(engine.getSnapshot().gateOpen).toBe(true);
    expect(engine.getSnapshot().modules.code).toBe(true);
    expect(internal.level.grid[10][44]).toBe('.');

    engine.destroy();
  });

  it('deterministically generates and traverses all 8 combinations (day/night × flag/stars × classic/elevated) for both normal and Super player', () => {
    const themes: MicroTheme[] = ['day', 'night'];
    const goals: MicroGoal[] = ['flag', 'stars'];
    const routes: MicroRoute[] = ['classic', 'elevated'];

    // Verify classic and elevated routes have genuinely distinct platform grids
    const classicGrid = createMicroGameLevel('day', 'stars', 'classic').grid.map((r) => r.join('')).join('\n');
    const elevatedGrid = createMicroGameLevel('day', 'stars', 'elevated').grid.map((r) => r.join('')).join('\n');
    expect(elevatedGrid).not.toBe(classicGrid);

    let combinationsVerified = 0;
    for (const theme of themes) {
      for (const goal of goals) {
        for (const route of routes) {
          const level = createMicroGameLevel(theme, goal, route);
          expect(level.themeStyle).toBe(theme === 'day' ? 'micro_day' : 'micro_night');
          expect(level.exit.kind).toBe(goal === 'stars' ? 'door' : 'flag');
          expect(level.stars.length).toBe(goal === 'stars' ? 3 : 0);

          // Checkpoint must sit safely above solid ground with no enemy overlapping it
          expect(level.checkpoint).toBeDefined();
          const cpCol = Math.floor(level.checkpoint!.x / TILE_SIZE);
          expect(level.grid[11][cpCol]).toBe('#');
          for (const bug of level.bugs) {
            expect(bug.minX <= level.checkpoint!.x && bug.maxX >= level.checkpoint!.x).toBe(false);
          }

          // Real physics traversal for BOTH normal and Super Dev!
          for (const poweredUp of [false, true]) {
            const result = simulateMicroTraversal(level, poweredUp);
            expect(result.fellInPit).toBe(false);
            expect(result.reachedExit).toBe(true);
            if (goal === 'stars') {
              expect(result.starsCollected.size).toBe(3);
            }
          }
          combinationsVerified += 1;
        }
      }
    }
    expect(combinationsVerified).toBe(8);
  });

  it('guards console_terminal against incomplete MicroConfig and supports replayMicroGame & retryDesignChoices', () => {
    const engine = new GameJamQuestEngine(createMockCanvas(), () => {}, () => {}, { routesV2: true });
    const internal = engine as unknown as {
      phase: string;
      progress: {
        modules: { idea: boolean; design: boolean; code: boolean; test: boolean };
        selectedGoal: MicroGoal | null;
        selectedTheme: MicroTheme | null;
        selectedRoute: MicroRoute | null;
        npcsTalked: Set<string>;
        collectedStars: Set<string>;
      };
      loadLevel: (id: string, reset?: boolean) => void;
      openTerminalDialog: (id: string) => void;
      checkExit: () => void;
      player: { x: number; y: number };
      level: LevelDefinition;
    };

    engine.startNewGame();
    internal.progress.modules = { idea: true, design: true, code: true, test: true };
    internal.progress.selectedGoal = 'stars';
    internal.progress.selectedTheme = 'night';
    internal.progress.selectedRoute = null; // Missing route!

    // Must NOT silently default missing route
    expect(engine.getMicroConfig()).toBeNull();
    internal.loadLevel('final_stage', true);
    internal.openTerminalDialog('console_terminal');
    expect(engine.getSnapshot().dialog?.choices?.[0]?.disabled).toBe(true);

    // Complete config -> replayMicroGame starts micro_game immediately with cleared stars
    internal.progress.selectedRoute = 'elevated';
    internal.progress.collectedStars.add('star_1');
    expect(engine.getMicroConfig()).toEqual({
      version: 2,
      theme: 'night',
      goal: 'stars',
      route: 'elevated',
    });

    engine.replayMicroGame();
    expect(engine.getSnapshot().phase).toBe('MICRO_GAME');
    expect(engine.getSnapshot().levelId).toBe('micro_game');
    expect(engine.getSnapshot().microStarsCollected).toBe(0);
    expect(engine.getSnapshot().worldSubtitle).toContain('YÜKSELEN ROTA');

    // retryDesignChoices returns to world_1_2 preserving FİKİR/KOD/TEST, and exit jumps straight to final_stage
    internal.progress.npcsTalked = new Set(['designer', 'artist', 'programmer']);
    engine.retryDesignChoices();
    expect(engine.getSnapshot().levelId).toBe('world_1_2');
    expect(engine.getSnapshot().modules.idea).toBe(true);
    expect(engine.getSnapshot().modules.code).toBe(true);
    expect(engine.getSnapshot().modules.test).toBe(true);
    expect(engine.getSnapshot().modules.design).toBe(false);

    internal.openTerminalDialog('theme_terminal');
    engine.selectDialogOption('day');
    internal.openTerminalDialog('route_terminal');
    engine.selectDialogOption('classic');
    expect(engine.getSnapshot().modules.design).toBe(true);

    internal.player.x = internal.level.exit.x;
    internal.player.y = internal.level.exit.y;
    internal.checkExit();
    expect(engine.getSnapshot().phase).toBe('LEVEL_TRANSITION');
    expect(engine.getSnapshot().transitionTitle).toContain('FINAL WORLD');

    engine.destroy();
  });
});
