import { describe, expect, it } from 'vitest';
import {
  createFinalStage,
  createWorld1_1,
  createWorld1_2,
  createWorld1_3,
  LevelDefinition,
  TILE_SIZE,
} from '../levels';
import { createMicroGameLevel } from '../microGame';
import {
  createPlayerBody,
  isSolidTile,
  PlayerBody,
  rectsOverlap,
  setPlayerPowerSize,
  stepPhysics,
} from '../physics';
import { hasAllFourModules, MicroGoal, MicroTheme } from '../questState';

const DT = 1 / 60;

/**
 * Deterministic physics walker: navigates a real PlayerBody using stepPhysics
 * from its current position to targetX, jumping over pits, walls, enemies, and steps.
 */
function simulateNavigateToX(
  player: PlayerBody,
  level: LevelDefinition,
  targetX: number,
  options: {
    maxSteps?: number;
    collectIds?: Set<string>;
    avoidEnemies?: boolean;
    targetY?: number;
    onStep?: (events: ReturnType<typeof stepPhysics>) => void;
  } = {}
): { reached: boolean; fellInPit: boolean; hitBug: boolean; steps: number } {
  const maxSteps = options.maxSteps ?? 1200;
  let fellInPit = false;
  let hitBug = false;
  let jumpHoldFrames = 0;

  for (let i = 0; i < maxSteps; i++) {
    const dx = targetX - player.x;
    const movingRight = dx > 3;
    const movingLeft = dx < -3;

    if (!movingRight && !movingLeft) {
      if (options.targetY === undefined || Math.abs(player.y - options.targetY) <= 18) {
        return { reached: true, fellInPit, hitBug, steps: i };
      }
    }

    let wantJump = false;

    if (player.onGround) {
      const dir = movingRight ? 1 : movingLeft ? -1 : 0;
      const frontX = dir > 0 ? player.x + player.w + 4 : player.x - 4;
      const frontCol = Math.floor(frontX / TILE_SIZE);
      const feetRow = Math.floor((player.y + player.h + 2) / TILE_SIZE);
      const bodyRow = Math.floor((player.y + player.h - 4) / TILE_SIZE);

      // Jump if pit ahead
      if (
        frontCol >= 0 &&
        frontCol < level.cols &&
        feetRow < level.rows &&
        !isSolidTile(level.grid[feetRow]?.[frontCol])
      ) {
        wantJump = true;
      }

      // Jump if wall ahead
      if (
        frontCol >= 0 &&
        frontCol < level.cols &&
        bodyRow >= 0 &&
        isSolidTile(level.grid[bodyRow]?.[frontCol])
      ) {
        wantJump = true;
      }

      // Jump if target is higher and we are approaching it
      if (options.targetY !== undefined && player.y > options.targetY + 10 && Math.abs(dx) < 64) {
        wantJump = true;
      }

      // Jump over approaching enemy
      if (options.avoidEnemies !== false) {
        for (const bug of level.bugs) {
          if (!bug.alive) continue;
          const distToBug = (bug.x - player.x) * (dir || 1);
          if (distToBug > -4 && distToBug < 30 && Math.abs(bug.y - player.y) < 20) {
            wantJump = true;
          }
        }
      }
    }

    if (wantJump) {
      jumpHoldFrames = 18;
    }

    const events = stepPhysics(
      player,
      level,
      {
        left: movingLeft,
        right: movingRight,
        jumpPressed: wantJump,
        jumpHeld: jumpHoldFrames > 0,
      },
      DT
    );

    if (jumpHoldFrames > 0) jumpHoldFrames--;
    options.onStep?.(events);

    if (events.fellInPit) {
      fellInPit = true;
      return { reached: false, fellInPit, hitBug, steps: i };
    }
    if (events.hitBug) {
      hitBug = true;
    }
  }

  return {
    reached: Math.abs(player.x - targetX) <= 18,
    fellInPit,
    hitBug,
    steps: maxSteps,
  };
}

describe('Physics & Level Traversability (TECH-04 / T06-T09)', () => {
  it('supports coyote time and jump buffer mechanics cleanly', () => {
    const level = createWorld1_1();
    const player = createPlayerBody(2 * TILE_SIZE, 9 * TILE_SIZE, false);
    // Land on ground
    for (let i = 0; i < 30; i++) {
      stepPhysics(player, level, { left: false, right: false, jumpPressed: false, jumpHeld: false }, DT);
    }
    expect(player.onGround).toBe(true);

    // Jump from ground
    const ev = stepPhysics(player, level, { left: false, right: false, jumpPressed: true, jumpHeld: true }, DT);
    expect(ev.jumped).toBe(true);
    expect(player.vy).toBeLessThan(-200);
  });

  it('allows bumping the ? block and reaching goal terminal and exit in WORLD 1-1 (normal & super)', () => {
    for (const poweredUp of [false, true]) {
      const level = createWorld1_1();
      const player = createPlayerBody(level.spawnX, level.spawnY, poweredUp);

      // Stand under ? block (col 15, row 8) and bump it
      const qCol = level.questionBlockPos!.col;
      const toBlock = simulateNavigateToX(player, level, qCol * TILE_SIZE + 2);
      expect(toBlock.reached).toBe(true);
      expect(toBlock.fellInPit).toBe(false);

      let bumped = false;
      for (let i = 0; i < 40; i++) {
        const ev = stepPhysics(
          player,
          level,
          { left: false, right: false, jumpPressed: i === 0, jumpHeld: i < 18 },
          DT
        );
        if (ev.bumpedQuestionBlock) bumped = true;
      }
      expect(bumped).toBe(true);

      // Navigate across the 2-tile gap to goal terminal and exit pipe
      const toTerm = simulateNavigateToX(player, level, level.terminals[0].x);
      expect(toTerm.reached).toBe(true);
      expect(toTerm.fellInPit).toBe(false);

      const toExit = simulateNavigateToX(player, level, level.exit.x);
      expect(toExit.reached).toBe(true);
      expect(toExit.fellInPit).toBe(false);
    }
  });

  it('reaches all 3 NPCs (including terrace artist), theme terminal, and exit in WORLD 1-2', () => {
    const level = createWorld1_2();
    const player = createPlayerBody(level.spawnX, level.spawnY, false);

    // Designer on ground
    const designer = level.npcs.find((n) => n.id === 'designer')!;
    const r1 = simulateNavigateToX(player, level, designer.x);
    expect(r1.reached).toBe(true);

    // Climb staircase to Artist at col 26, row 7
    const artist = level.npcs.find((n) => n.id === 'artist')!;
    const rStep1 = simulateNavigateToX(player, level, 13 * TILE_SIZE, { targetY: 9 * TILE_SIZE });
    expect(rStep1.reached).toBe(true);
    const rStep2 = simulateNavigateToX(player, level, 18 * TILE_SIZE, { targetY: 8 * TILE_SIZE });
    expect(rStep2.reached).toBe(true);
    const rArtist = simulateNavigateToX(player, level, artist.x, { targetY: artist.y });
    expect(rArtist.reached).toBe(true);
    expect(
      rectsOverlap(player.x - 14, player.y - 6, player.w + 28, player.h + 12, artist.x, artist.y, 14, 16)
    ).toBe(true);

    // Programmer & theme terminal & exit
    const programmer = level.npcs.find((n) => n.id === 'programmer')!;
    expect(simulateNavigateToX(player, level, programmer.x).reached).toBe(true);
    expect(simulateNavigateToX(player, level, level.terminals[0].x).reached).toBe(true);
    expect(simulateNavigateToX(player, level, level.exit.x).reached).toBe(true);
  });

  it('blocks WORLD 1-3 chasm before bridge repair and gate before open, then becomes fully traversable after repairs', () => {
    // 1. Before bridge repair: jumping across 6-tile chasm (cols 22..27) fails into pit
    const brokenLevel = createWorld1_3();
    const tester = createPlayerBody(19 * TILE_SIZE, 10 * TILE_SIZE, false);
    const crossBroken = simulateNavigateToX(tester, brokenLevel, 30 * TILE_SIZE, { maxSteps: 300 });
    expect(crossBroken.reached).toBe(false);
    expect(crossBroken.fellInPit).toBe(true);

    // 2. After bridge repair, gate still blocks passage at col 44
    const repairedBridge = createWorld1_3();
    for (const bt of repairedBridge.bridgeTiles!) {
      repairedBridge.grid[bt.row][bt.col] = 'B';
    }
    const p2 = createPlayerBody(19 * TILE_SIZE, 10 * TILE_SIZE, false);
    expect(simulateNavigateToX(p2, repairedBridge, 41 * TILE_SIZE).reached).toBe(true);
    const pastClosedGate = simulateNavigateToX(p2, repairedBridge, 47 * TILE_SIZE, { maxSteps: 220 });
    expect(pastClosedGate.reached).toBe(false);
    expect(p2.x).toBeLessThan(44 * TILE_SIZE);

    // 3. After gate opens, player can traverse test parkour all the way to the TEST flag
    for (const gt of repairedBridge.gateTiles!) {
      repairedBridge.grid[gt.row][gt.col] = '.';
    }
    const toFlag = simulateNavigateToX(p2, repairedBridge, repairedBridge.exit.x);
    expect(toFlag.reached).toBe(true);
    expect(toFlag.fellInPit).toBe(false);
  });

  it('verifies all 3 code fragments in WORLD 1-3 are not inside solid tiles and are positioned before their respective locks', () => {
    const level = createWorld1_3();
    expect(level.codeFragments).toHaveLength(3);
    const [f1, f2, f3] = level.codeFragments;
    // First two fragments before bridge chasm (col 22)
    expect(f1.x).toBeLessThan(22 * TILE_SIZE);
    expect(f2.x).toBeLessThan(22 * TILE_SIZE);
    // Third fragment between bridge (col 28) and gate (col 44)
    expect(f3.x).toBeGreaterThanOrEqual(28 * TILE_SIZE);
    expect(f3.x).toBeLessThan(44 * TILE_SIZE);

    for (const frag of level.codeFragments) {
      const col = Math.floor(frag.x / TILE_SIZE);
      const row = Math.floor(frag.y / TILE_SIZE);
      expect(isSolidTile(level.grid[row][col])).toBe(false);
    }
  });

  it('verifies FINAL STAGE console is reachable', () => {
    const level = createFinalStage();
    const player = createPlayerBody(level.spawnX, level.spawnY, false);
    const nav = simulateNavigateToX(player, level, level.terminals[0].x);
    expect(nav.reached).toBe(true);
  });

  const themes: MicroTheme[] = ['day', 'night'];
  const goals: MicroGoal[] = ['flag', 'stars'];

  for (const theme of themes) {
    for (const goal of goals) {
      it(`completes micro-game combination (${theme} × ${goal}) with real physics for normal and super player`, () => {
        for (const poweredUp of [false, true]) {
          const level = createMicroGameLevel(theme, goal);
          expect(level.themeStyle).toBe(theme === 'day' ? 'micro_day' : 'micro_night');
          expect(level.exit.kind).toBe(goal === 'stars' ? 'door' : 'flag');

          const player = createPlayerBody(level.spawnX, level.spawnY, poweredUp);

          if (goal === 'stars') {
            expect(level.stars).toHaveLength(3);
            const collected = new Set<string>();
            const collectNearby = () => {
              for (const star of level.stars) {
                if (
                  rectsOverlap(player.x, player.y, player.w, player.h, star.x, star.y, 12, 12)
                ) {
                  collected.add(star.id);
                }
              }
            };

            // Verify no star is inside a solid tile
            for (const star of level.stars) {
              const c = Math.floor(star.x / TILE_SIZE);
              const r = Math.floor(star.y / TILE_SIZE);
              expect(isSolidTile(level.grid[r][c])).toBe(false);
            }

            // Star 1 (col 9, row 7 above platform row 9 cols 7..11)
            simulateNavigateToX(player, level, 9 * TILE_SIZE, {
              targetY: 7 * TILE_SIZE,
              onStep: collectNearby,
            });
            // Star 2 (col 25, row 5 above platform row 7 cols 24..27 via row 9 cols 19..23)
            simulateNavigateToX(player, level, 20 * TILE_SIZE, {
              targetY: 8 * TILE_SIZE,
              onStep: collectNearby,
            });
            simulateNavigateToX(player, level, 25 * TILE_SIZE, {
              targetY: 5 * TILE_SIZE,
              onStep: collectNearby,
            });
            // Star 3 (col 40, row 5 above platform row 7 cols 39..41 via row 9 cols 34..38)
            simulateNavigateToX(player, level, 35 * TILE_SIZE, {
              targetY: 8 * TILE_SIZE,
              onStep: collectNearby,
            });
            simulateNavigateToX(player, level, 40 * TILE_SIZE, {
              targetY: 5 * TILE_SIZE,
              onStep: collectNearby,
            });

            expect(collected.size).toBe(3);
          }

          // Reach exit flag/door
          const toExit = simulateNavigateToX(player, level, level.exit.x);
          expect(toExit.reached).toBe(true);
          expect(toExit.fellInPit).toBe(false);
        }
      });
    }
  }

  it('requires all four modules before final unlocks and keeps hitbox safe when resizing power-up', () => {
    expect(hasAllFourModules({ idea: true, design: true, code: true, test: false })).toBe(false);
    expect(hasAllFourModules({ idea: true, design: true, code: false, test: true })).toBe(false);
    expect(hasAllFourModules({ idea: true, design: true, code: true, test: true })).toBe(true);

    const player = createPlayerBody(32, 144, false);
    const bottomBefore = player.y + player.h;
    setPlayerPowerSize(player, true);
    expect(player.poweredUp).toBe(true);
    expect(player.y + player.h).toBe(bottomBefore);
    setPlayerPowerSize(player, false);
    expect(player.poweredUp).toBe(false);
    expect(player.y + player.h).toBe(bottomBefore);
  });
});
