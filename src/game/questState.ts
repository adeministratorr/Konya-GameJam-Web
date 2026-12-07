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
  kind: 'npc' | 'goal_terminal' | 'theme_terminal' | 'bridge_terminal' | 'gate_terminal' | 'console_terminal';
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
  poweredUp: boolean;
  enemiesStomped: number;
  elapsedSeconds: number;
  selectedGoal: MicroGoal | null;
  selectedTheme: MicroTheme | null;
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
  npcsTalked: Set<string>;
  codeFragments: Set<string>;
  collectedCoins: Set<string>;
  collectedStars: Set<string>;
  usedPowerBlocks: Set<string>;
  bridgeFixed: boolean;
  gateOpen: boolean;
  score: number;
  lives: number;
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

export function createInitialQuestProgress(): QuestProgress {
  return {
    modules: {
      idea: false,
      design: false,
      code: false,
      test: false,
    },
    selectedGoal: null,
    selectedTheme: null,
    npcsTalked: new Set<string>(),
    codeFragments: new Set<string>(),
    collectedCoins: new Set<string>(),
    collectedStars: new Set<string>(),
    usedPowerBlocks: new Set<string>(),
    bridgeFixed: false,
    gateOpen: false,
    score: 0,
    lives: 3,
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
