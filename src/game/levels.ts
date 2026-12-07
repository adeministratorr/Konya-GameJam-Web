import { LevelId } from './questState';
import { TrackId } from './audio';

export const TILE_SIZE = 16;
export const VIEW_WIDTH = 384;
export const VIEW_HEIGHT = 216;

// Tile codes:
// '.' empty
// '#' ground / brick solid
// 'P' platform brick
// 'B' bridge (dynamic in 1-3)
// 'G' locked gate (dynamic in 1-3)
// 'Q' question block (triggers FİKİR in 1-1)
// 'M' power-up mushroom ? block (spawns sliding Güç Mantarı)
// 'U' used question block
export type TileChar = '.' | '#' | 'P' | 'B' | 'G' | 'Q' | 'M' | 'U';

export interface CoinEntity {
  id: string;
  x: number;
  y: number;
}

export interface CodeFragmentEntity {
  id: string;
  x: number;
  y: number;
  label: string;
}

export interface StarEntity {
  id: string;
  x: number;
  y: number;
}

export interface NpcEntity {
  id: 'designer' | 'artist' | 'programmer';
  name: string;
  role: string;
  x: number;
  y: number;
  color: string;
  speech: string;
}

export interface TerminalEntity {
  id:
    | 'goal_terminal'
    | 'theme_terminal'
    | 'route_terminal'
    | 'bridge_terminal'
    | 'gate_terminal'
    | 'console_terminal';
  label: string;
  x: number;
  y: number;
}

export interface BugEnemy {
  id: string;
  kind: 'bug' | 'bot';
  x: number;
  y: number;
  minX: number;
  maxX: number;
  vx: number;
  alive: boolean;
}

export interface PowerUpEntity {
  id: string;
  kind: 'mushroom';
  x: number;
  y: number;
  vx: number;
  vy: number;
  collected: boolean;
}

export interface LevelDefinition {
  id: LevelId;
  worldLabel: string;
  worldSubtitle: string;
  themeStyle: 'overworld' | 'workshop' | 'dungeon' | 'stage' | 'micro_day' | 'micro_night';
  musicTrack: TrackId;
  cols: number;
  rows: number;
  grid: TileChar[][];
  spawnX: number;
  spawnY: number;
  checkpoint?: { x: number; y: number };
  exit: { x: number; y: number; kind: 'pipe' | 'door' | 'flag' };
  coins: CoinEntity[];
  codeFragments: CodeFragmentEntity[];
  stars: StarEntity[];
  npcs: NpcEntity[];
  terminals: TerminalEntity[];
  bugs: BugEnemy[];
  powerUps: PowerUpEntity[];
  questionBlockPos?: { col: number; row: number };
  bridgeTiles?: { col: number; row: number }[];
  gateTiles?: { col: number; row: number }[];
}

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

export function createWorld1_1(): LevelDefinition {
  const cols = 56;
  const rows = 14;
  const grid = makeEmptyGrid(cols, rows);

  // Safe tutorial ground with one small 2-tile practice gap (x=28..29)
  fillGround(grid, 0, 27, 11);
  fillGround(grid, 30, cols - 1, 11);

  // Tutorial step platforms (every step <= 2 tiles high, gap <= 2 tiles)
  setPlatform(grid, 8, 12, 9);
  // Question block for FİKİR module at col 15, row 8
  grid[8][15] = 'Q';
  setPlatform(grid, 14, 14, 8);
  setPlatform(grid, 16, 16, 8);

  // Bonus Power-Up Mushroom block reachable right above col 22!
  setPlatform(grid, 21, 24, 9);
  grid[6][22] = 'M';

  // Platform after gap
  setPlatform(grid, 33, 37, 9);

  return {
    id: 'world_1_1',
    worldLabel: 'WORLD 1-1',
    worldSubtitle: 'LEARN THE GAME',
    themeStyle: 'overworld',
    musicTrack: 'game_world1',
    cols,
    rows,
    grid,
    spawnX: 2 * TILE_SIZE,
    spawnY: 9 * TILE_SIZE,
    checkpoint: { x: 25 * TILE_SIZE, y: 10 * TILE_SIZE },
    exit: { x: 51 * TILE_SIZE, y: 9 * TILE_SIZE, kind: 'pipe' },
    questionBlockPos: { col: 15, row: 8 },
    coins: [
      { id: '1_1_c1', x: 9 * TILE_SIZE + 4, y: 7 * TILE_SIZE + 4 },
      { id: '1_1_c2', x: 11 * TILE_SIZE + 4, y: 7 * TILE_SIZE + 4 },
      { id: '1_1_c3', x: 23 * TILE_SIZE + 4, y: 7 * TILE_SIZE + 4 },
      { id: '1_1_c4', x: 28 * TILE_SIZE + 8, y: 8 * TILE_SIZE + 4 },
      { id: '1_1_c5', x: 34 * TILE_SIZE + 4, y: 7 * TILE_SIZE + 4 },
    ],
    codeFragments: [],
    stars: [],
    npcs: [],
    terminals: [
      {
        id: 'goal_terminal',
        label: 'HEDEF TERMİNALİ',
        x: 42 * TILE_SIZE,
        y: 10 * TILE_SIZE,
      },
    ],
    bugs: [
      {
        id: '1_1_bug_1',
        kind: 'bug',
        x: 19 * TILE_SIZE,
        y: 10 * TILE_SIZE + 4,
        minX: 17 * TILE_SIZE,
        maxX: 23 * TILE_SIZE,
        vx: 30,
        alive: true,
      },
      {
        id: '1_1_bot_1',
        kind: 'bot',
        x: 34 * TILE_SIZE,
        y: 10 * TILE_SIZE + 4,
        minX: 31 * TILE_SIZE,
        maxX: 39 * TILE_SIZE,
        vx: 34,
        alive: true,
      },
    ],
    powerUps: [],
  };
}

export function createWorld1_2(routesV2 = false): LevelDefinition {
  const cols = 54;
  const rows = 14;
  const grid = makeEmptyGrid(cols, rows);

  // Solid computer lab / workshop floor
  fillGround(grid, 0, cols - 1, 11);

  // Effortless 1-tile-step staircase to upper studio terrace (zero hidden overhangs!)
  setPlatform(grid, 12, 15, 10); // +1 tile up from floor
  setPlatform(grid, 17, 21, 9); // +1 tile up, 1-tile gap
  setPlatform(grid, 23, 30, 8); // +1 tile up, wide terrace for Piksel Sanatçısı NPC
  setPlatform(grid, 32, 34, 9); // stepping stone back down toward open floor

  // Power-Up Mushroom block reachable from Platform 2 (row 9 -> block at row 6)
  grid[6][19] = 'M';

  return {
    id: 'world_1_2',
    worldLabel: 'WORLD 1-2',
    worldSubtitle: 'BUILD YOUR TEAM',
    themeStyle: 'workshop',
    musicTrack: 'game_workshop',
    cols,
    rows,
    grid,
    spawnX: 2 * TILE_SIZE,
    spawnY: 9 * TILE_SIZE,
    checkpoint: { x: 24 * TILE_SIZE, y: 7 * TILE_SIZE },
    exit: { x: 49 * TILE_SIZE, y: 9 * TILE_SIZE, kind: 'door' },
    coins: [
      { id: '1_2_c1', x: 13 * TILE_SIZE + 4, y: 8 * TILE_SIZE + 4 },
      { id: '1_2_c2', x: 18 * TILE_SIZE + 4, y: 7 * TILE_SIZE + 4 },
      { id: '1_2_c3', x: 28 * TILE_SIZE + 4, y: 6 * TILE_SIZE + 4 },
      { id: '1_2_c4', x: 33 * TILE_SIZE + 4, y: 7 * TILE_SIZE + 4 },
    ],
    codeFragments: [],
    stars: [],
    npcs: [
      {
        id: 'designer',
        name: 'Tasarımcı',
        role: 'Bölüm ve Oynanış Tasarımı',
        x: 8 * TILE_SIZE,
        y: 10 * TILE_SIZE,
        color: '#FFD34E',
        speech: 'Bölüm ritmini ve oyuncu kurallarını dengeliyorum; her zıplama okunabilir olmalı.',
      },
      {
        id: 'artist',
        name: 'Piksel Sanatçısı',
        role: '8-Bit Görsel ve Atmosfer',
        x: 26 * TILE_SIZE,
        y: 7 * TILE_SIZE,
        color: '#6488FF',
        speech: 'Az renkli keskin piksel paletiyle karakterlere ve sahnelere kimlik kazandırıyorum.',
      },
      {
        id: 'programmer',
        name: 'Yazılımcı',
        role: 'Oyun Mekaniği ve Fizik',
        x: 37 * TILE_SIZE,
        y: 10 * TILE_SIZE,
        color: '#74D378',
        speech: 'Hareket fiziği, çarpışma ve görev durumlarını çalışan koda dönüştürüyorum.',
      },
    ],
    terminals: routesV2
      ? [
          {
            id: 'route_terminal',
            label: 'ROTA TERMİNALİ',
            x: 41 * TILE_SIZE,
            y: 10 * TILE_SIZE,
          },
          {
            id: 'theme_terminal',
            label: 'TEMA TERMİNALİ',
            x: 45 * TILE_SIZE,
            y: 10 * TILE_SIZE,
          },
        ]
      : [
          {
            id: 'theme_terminal',
            label: 'TEMA TERMİNALİ',
            x: 43 * TILE_SIZE,
            y: 10 * TILE_SIZE,
          },
        ],
    bugs: [
      {
        id: '1_2_bug_1',
        kind: 'bug',
        x: 18 * TILE_SIZE,
        y: 10 * TILE_SIZE + 4,
        minX: 16 * TILE_SIZE,
        maxX: 25 * TILE_SIZE,
        vx: 30,
        alive: true,
      },
      {
        id: '1_2_bot_1',
        kind: 'bot',
        x: 29 * TILE_SIZE,
        y: 10 * TILE_SIZE + 4,
        minX: 27 * TILE_SIZE,
        maxX: 34 * TILE_SIZE,
        vx: 28,
        alive: true,
      },
    ],
    powerUps: [],
  };
}

export function createWorld1_3(): LevelDefinition {
  const cols = 74;
  const rows = 14;
  const grid = makeEmptyGrid(cols, rows);

  // Section 1: Before missing bridge (0..21) — comfortable stepping platforms
  fillGround(grid, 0, 21, 11);
  setPlatform(grid, 6, 10, 9);
  setPlatform(grid, 12, 17, 7); // 1-tile gap from 6..10, +2 tiles up (easy!)

  // Power-Up Mushroom block right before the chasm
  grid[8][18] = 'M';

  // Chasm at cols 22..27 (6 tiles = 96px -> impassable until bridge repaired!)
  const bridgeTiles: { col: number; row: number }[] = [];
  for (let c = 22; c <= 27; c++) {
    bridgeTiles.push({ col: c, row: 11 });
  }

  // Section 2: Between bridge and locked gate (28..45)
  fillGround(grid, 28, 46, 11);
  setPlatform(grid, 32, 37, 9);
  for (let r = 0; r <= 6; r++) {
    grid[r][44] = '#';
  }
  const gateTiles: { col: number; row: number }[] = [];
  for (let r = 7; r <= 10; r++) {
    grid[r][44] = 'G';
    gateTiles.push({ col: 44, row: r });
  }

  // Section 3: Safe test parkour after gate (47..73)
  fillGround(grid, 47, 54, 11);
  fillGround(grid, 57, 61, 11);
  fillGround(grid, 64, cols - 1, 11);
  setPlatform(grid, 51, 53, 9);
  setPlatform(grid, 58, 60, 9);
  setPlatform(grid, 66, 68, 9);

  return {
    id: 'world_1_3',
    worldLabel: 'WORLD 1-3',
    worldSubtitle: 'THE DEBUG DUNGEON',
    themeStyle: 'dungeon',
    musicTrack: 'game_dungeon',
    cols,
    rows,
    grid,
    spawnX: 2 * TILE_SIZE,
    spawnY: 9 * TILE_SIZE,
    checkpoint: { x: 47 * TILE_SIZE, y: 10 * TILE_SIZE },
    exit: { x: 70 * TILE_SIZE, y: 9 * TILE_SIZE, kind: 'flag' },
    bridgeTiles,
    gateTiles,
    coins: [
      { id: '1_3_c1', x: 8 * TILE_SIZE + 4, y: 7 * TILE_SIZE + 4 },
      { id: '1_3_c2', x: 24 * TILE_SIZE + 4, y: 9 * TILE_SIZE + 4 },
      { id: '1_3_c3', x: 52 * TILE_SIZE + 4, y: 7 * TILE_SIZE + 4 },
      { id: '1_3_c4', x: 59 * TILE_SIZE + 4, y: 7 * TILE_SIZE + 4 },
      { id: '1_3_c5', x: 67 * TILE_SIZE + 4, y: 7 * TILE_SIZE + 4 },
    ],
    codeFragments: [
      { id: 'frag_1', x: 8 * TILE_SIZE + 2, y: 8 * TILE_SIZE, label: 'KOD #1' },
      { id: 'frag_2', x: 15 * TILE_SIZE + 2, y: 6 * TILE_SIZE, label: 'KOD #2' },
      { id: 'frag_3', x: 35 * TILE_SIZE + 2, y: 8 * TILE_SIZE, label: 'KOD #3' },
    ],
    stars: [],
    npcs: [],
    terminals: [
      {
        id: 'bridge_terminal',
        label: 'KÖPRÜ TERMİNALİ',
        x: 19 * TILE_SIZE,
        y: 10 * TILE_SIZE,
      },
      {
        id: 'gate_terminal',
        label: 'KAPI TERMİNALİ',
        x: 41 * TILE_SIZE,
        y: 10 * TILE_SIZE,
      },
    ],
    bugs: [
      {
        id: 'bug_0',
        kind: 'bug',
        x: 11 * TILE_SIZE,
        y: 10 * TILE_SIZE + 4,
        minX: 7 * TILE_SIZE,
        maxX: 16 * TILE_SIZE,
        vx: 32,
        alive: true,
      },
      {
        id: 'bug_1',
        kind: 'bot',
        x: 31 * TILE_SIZE,
        y: 10 * TILE_SIZE + 4,
        minX: 29 * TILE_SIZE,
        maxX: 39 * TILE_SIZE,
        vx: 38,
        alive: true,
      },
      {
        id: 'bug_2',
        kind: 'bug',
        x: 65 * TILE_SIZE,
        y: 10 * TILE_SIZE + 4,
        minX: 64 * TILE_SIZE,
        maxX: 68 * TILE_SIZE,
        vx: 34,
        alive: true,
      },
    ],
    powerUps: [],
  };
}

export function createFinalStage(): LevelDefinition {
  const cols = 26;
  const rows = 14;
  const grid = makeEmptyGrid(cols, rows);
  fillGround(grid, 0, cols - 1, 11);
  setPlatform(grid, 8, 17, 10);

  return {
    id: 'final_stage',
    worldLabel: 'FINAL WORLD',
    worldSubtitle: 'KARTUŞU KONSOLA TAK',
    themeStyle: 'stage',
    musicTrack: 'game_workshop',
    cols,
    rows,
    grid,
    spawnX: 3 * TILE_SIZE,
    spawnY: 9 * TILE_SIZE,
    exit: { x: 23 * TILE_SIZE, y: 9 * TILE_SIZE, kind: 'door' },
    coins: [
      { id: 'final_c1', x: 10 * TILE_SIZE + 4, y: 8 * TILE_SIZE + 4 },
      { id: 'final_c2', x: 12 * TILE_SIZE + 4, y: 8 * TILE_SIZE + 4 },
    ],
    codeFragments: [],
    stars: [],
    npcs: [],
    terminals: [
      {
        id: 'console_terminal',
        label: 'OYUN KONSOLU',
        x: 15 * TILE_SIZE,
        y: 9 * TILE_SIZE,
      },
    ],
    bugs: [],
    powerUps: [],
  };
}
