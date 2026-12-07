import { LevelDefinition, TILE_SIZE, TileChar } from './levels';
import { MicroGoal, MicroTheme } from './questState';

function makeEmptyGrid(cols: number, rows: number): TileChar[][] {
  return Array.from({ length: rows }, () => Array.from({ length: cols }, () => '.' as TileChar));
}

function fillGround(grid: TileChar[][], fromCol: number, toCol: number, floorRow = 11): void {
  for (let c = fromCol; c <= toCol; c++) {
    for (let r = floorRow; r < grid.length; r++) {
      grid[r][c] = '#';
    }
  }
}

function setPlatform(grid: TileChar[][], fromCol: number, toCol: number, row: number): void {
  for (let c = fromCol; c <= toCol; c++) {
    if (grid[row] && grid[row][c] !== undefined) {
      grid[row][c] = 'P';
    }
  }
}

/**
 * Generates a genuinely playable 15–25 second micro-platformer level
 * configured by the player's choices (day/night theme × flag/3-star goal).
 * All 4 combinations are guaranteed reachable and completable.
 */
export function createMicroGameLevel(theme: MicroTheme, goal: MicroGoal): LevelDefinition {
  const cols = 56;
  const rows = 14;
  const grid = makeEmptyGrid(cols, rows);

  // Clean, fair 15–25s platformer layout with 3 small 2-tile gaps
  fillGround(grid, 0, 14, 11);
  // Gap 15..16
  fillGround(grid, 17, 29, 11);
  // Gap 30..31
  fillGround(grid, 32, 42, 11);
  // Gap 43..44
  fillGround(grid, 45, cols - 1, 11);

  // Comfortable stepping platforms (all jumps <= 2 tiles high, <= 2 tiles gap)
  setPlatform(grid, 7, 11, 9);
  setPlatform(grid, 19, 23, 9);
  setPlatform(grid, 24, 27, 7);
  setPlatform(grid, 34, 38, 9);
  setPlatform(grid, 39, 41, 7);
  setPlatform(grid, 47, 50, 9);

  // Bonus Power-Up Mushroom block early in the micro-game!
  grid[8][5] = 'M';

  const isStars = goal === 'stars';
  const themeLabel = theme === 'day' ? 'GÜNDÜZ' : 'GECE';
  const goalLabel = isStars ? '3 YILDIZ + ÇIKIŞ' : 'BAYRAĞA ULAŞ';

  return {
    id: 'micro_game',
    worldLabel: 'FINAL WORLD',
    worldSubtitle: `${themeLabel} · ${goalLabel}`,
    themeStyle: theme === 'day' ? 'micro_day' : 'micro_night',
    musicTrack: 'game_final',
    cols,
    rows,
    grid,
    spawnX: 2 * TILE_SIZE,
    spawnY: 9 * TILE_SIZE,
    checkpoint: { x: 32 * TILE_SIZE, y: 10 * TILE_SIZE },
    exit: {
      x: 52 * TILE_SIZE,
      y: 9 * TILE_SIZE,
      kind: isStars ? 'door' : 'flag',
    },
    coins: [
      { id: 'mg_c1', x: 8 * TILE_SIZE + 4, y: 7 * TILE_SIZE + 4 },
      { id: 'mg_c2', x: 15 * TILE_SIZE + 8, y: 8 * TILE_SIZE + 4 },
      { id: 'mg_c3', x: 21 * TILE_SIZE + 4, y: 7 * TILE_SIZE + 4 },
      { id: 'mg_c4', x: 36 * TILE_SIZE + 4, y: 7 * TILE_SIZE + 4 },
      { id: 'mg_c5', x: 48 * TILE_SIZE + 4, y: 7 * TILE_SIZE + 4 },
    ],
    codeFragments: [],
    stars: isStars
      ? [
          { id: 'star_1', x: 9 * TILE_SIZE + 2, y: 7 * TILE_SIZE + 2 },
          { id: 'star_2', x: 25 * TILE_SIZE + 2, y: 5 * TILE_SIZE + 2 },
          { id: 'star_3', x: 40 * TILE_SIZE + 2, y: 5 * TILE_SIZE + 2 },
        ]
      : [],
    npcs: [],
    terminals: [],
    bugs: [
      {
        id: 'mg_bug_0',
        kind: 'bug',
        x: 9 * TILE_SIZE,
        y: 10 * TILE_SIZE + 4,
        minX: 7 * TILE_SIZE,
        maxX: 13 * TILE_SIZE,
        vx: 34,
        alive: true,
      },
      {
        id: 'mg_bug_1',
        kind: 'bot',
        x: 20 * TILE_SIZE,
        y: 10 * TILE_SIZE + 4,
        minX: 18 * TILE_SIZE,
        maxX: 28 * TILE_SIZE,
        vx: 40,
        alive: true,
      },
      {
        id: 'mg_bug_2',
        kind: 'bug',
        x: 35 * TILE_SIZE,
        y: 10 * TILE_SIZE + 4,
        minX: 33 * TILE_SIZE,
        maxX: 41 * TILE_SIZE,
        vx: 42,
        alive: true,
      },
    ],
    powerUps: [],
  };
}
