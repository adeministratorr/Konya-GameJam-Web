export type GamePhase =
  | 'TITLE'
  | 'PLAYING'
  | 'DIALOG'
  | 'LEVEL_TRANSITION'
  | 'MICRO_GAME'
  | 'COMPLETE'
  | 'PAUSED'
  | 'GAME_OVER';

export type LevelId = 'world_1_1' | 'world_1_2' | 'world_1_3' | 'final_stage' | 'micro_game';

export type MicroGoal = 'flag' | 'stars';
export type MicroTheme = 'day' | 'night';
export type MicroRoute = 'classic' | 'elevated';
export type DifficultyMode = 'normal' | 'easy';

export interface MicroConfig {
  version: 2;
  theme: MicroTheme;
  goal: MicroGoal;
  route: MicroRoute;
}

/**
 * Feature flag for v4 8-combination game expansion (day/night × flag/stars × classic/elevated)
 * and WORLD 1-3 safe condition-choice debug terminals.
 * Default is OFF; enable via VITE_GAME_ROUTES_V2=1 or URL query ?routes=v2.
 */
export function isRoutesV2Enabled(): boolean {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  if (env?.VITE_GAME_ROUTES_V2 === '1' || env?.VITE_GAME_ROUTES_V2 === 'true') {
    return true;
  }
  if (typeof window !== 'undefined') {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('routes') === 'v2') {
        return true;
      }
    } catch {
      // Ignore malformed query string
    }
  }
  return false;
}

export interface ModulesCollected {
  idea: boolean;
  design: boolean;
  code: boolean;
  test: boolean;
}

export interface DialogChoice {
  id: string;
  label: string;
  description: string;
  active?: boolean;
  disabled?: boolean;
  previewColor?: string;
}

export interface ActiveDialog {
  kind:
    | 'npc'
    | 'goal_terminal'
    | 'theme_terminal'
    | 'route_terminal'
    | 'bridge_terminal'
    | 'gate_terminal'
    | 'console_terminal';
  speaker: string;
  title: string;
  body: string;
  note?: string;
  choices?: DialogChoice[];
}

export interface HudSnapshot {
  phase: GamePhase;
  levelId: LevelId;
  worldLabel: string;
  worldSubtitle: string;
  jamHours: 0 | 12 | 24 | 36 | 48;
  modules: ModulesCollected;
  score: number;
  highScore: number;
  lives: number;
  difficultyMode: DifficultyMode;
  routesV2Enabled: boolean;
  poweredUp: boolean;
  enemiesStomped: number;
  elapsedSeconds: number;
  selectedGoal: MicroGoal | null;
  selectedTheme: MicroTheme | null;
  selectedRoute: MicroRoute | null;
  npcsTalkedCount: number;
  codeFragmentsCollected: number;
  bridgeFixed: boolean;
  gateOpen: boolean;
  microStarsCollected: number;
  microStarsTotal: number;
  interactHint: string | null;
  statusBanner: string | null;
  dialog: ActiveDialog | null;
  transitionTitle: string;
  transitionSubtitle: string;
}

export interface QuestProgress {
  modules: ModulesCollected;
  selectedGoal: MicroGoal | null;
  selectedTheme: MicroTheme | null;
  selectedRoute: MicroRoute | null;
  npcsTalked: Set<string>;
  codeFragments: Set<string>;
  collectedCoins: Set<string>;
  collectedStars: Set<string>;
  usedPowerBlocks: Set<string>;
  bridgeFixed: boolean;
  gateOpen: boolean;
  score: number;
  lives: number;
  difficultyMode: DifficultyMode;
  poweredUp: boolean;
  enemiesStomped: number;
  jamHours: 0 | 12 | 24 | 36 | 48;
  elapsedSeconds: number;
  checkpointX: number;
  checkpointY: number;
  checkpointReached: boolean;
}

const HIGH_SCORE_KEY = 'genctek_gj26_highscore_v1';

export function loadHighScore(): number {
  try {
    const raw = localStorage.getItem(HIGH_SCORE_KEY);
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0;
  } catch {
    return 0;
  }
}

export function saveHighScore(score: number): number {
  const current = loadHighScore();
  const next = Math.max(current, Math.floor(score));
  try {
    localStorage.setItem(HIGH_SCORE_KEY, String(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function createInitialQuestProgress(difficultyMode: DifficultyMode = 'normal'): QuestProgress {
  return {
    modules: {
      idea: false,
      design: false,
      code: false,
      test: false,
    },
    selectedGoal: null,
    selectedTheme: null,
    selectedRoute: null,
    npcsTalked: new Set<string>(),
    codeFragments: new Set<string>(),
    collectedCoins: new Set<string>(),
    collectedStars: new Set<string>(),
    usedPowerBlocks: new Set<string>(),
    bridgeFixed: false,
    gateOpen: false,
    score: 0,
    lives: 3,
    difficultyMode,
    poweredUp: false,
    enemiesStomped: 0,
    jamHours: 0,
    elapsedSeconds: 0,
    checkpointX: 32,
    checkpointY: 144,
    checkpointReached: false,
  };
}

export function hasAllFourModules(modules: ModulesCollected): boolean {
  return modules.idea && modules.design && modules.code && modules.test;
}
