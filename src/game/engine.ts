import { retroAudio } from './audio';
import { GameInputController, VirtualControl } from './input';
import {
  createFinalStage,
  createWorld1_1,
  createWorld1_2,
  createWorld1_3,
  LevelDefinition,
  TILE_SIZE,
  VIEW_WIDTH,
} from './levels';
import { createMicroGameLevel } from './microGame';
import {
  createPlayerBody,
  PlayerBody,
  rectsOverlap,
  setPlayerPowerSize,
  stepPhysics,
} from './physics';
import {
  ActiveDialog,
  createInitialQuestProgress,
  DifficultyMode,
  GamePhase,
  hasAllFourModules,
  HudSnapshot,
  isRoutesV2Enabled,
  LevelId,
  loadHighScore,
  MicroConfig,
  MicroGoal,
  MicroRoute,
  MicroTheme,
  QuestProgress,
  saveHighScore,
} from './questState';
import { ConfettiPiece, PopParticle, renderGameFrame } from './renderer';

const FIXED_DT = 1 / 60;
const MAX_FRAME_DT = 0.05;

export type HudListener = (snapshot: HudSnapshot) => void;

export interface EngineOptions {
  routesV2?: boolean;
}

export class GameJamQuestEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private input: GameInputController;
  private onHudChange: HudListener;
  private onExitConsole: () => void;
  private readonly routesV2Enabled: boolean;

  private phase: GamePhase = 'TITLE';
  private previousPhaseBeforePause: GamePhase = 'PLAYING';
  private level: LevelDefinition = createWorld1_1();
  private player: PlayerBody = createPlayerBody(32, 144, false);
  private difficultyMode: DifficultyMode = 'normal';
  private progress: QuestProgress = createInitialQuestProgress('normal');
  private highScore: number = loadHighScore();

  private cameraX = 0;
  private time = 0;
  private accumulator = 0;
  private lastRafTime = 0;
  private rafId: number | null = null;
  private visible = true;
  private destroyed = false;

  private dialog: ActiveDialog | null = null;
  private statusBanner: string | null = null;
  private statusBannerTimer = 0;
  private transitionTimer = 0;
  private transitionNextLevel: LevelId | null = null;
  private transitionTitle = '';
  private transitionSubtitle = '';
  private interactHint: string | null = null;
  private nearbyPrompt: { x: number; y: number; text: string } | null = null;
  private confetti: ConfettiPiece[] = [];
  private confettiTimer = 0;
  private popups: PopParticle[] = [];
  private lastHudHash = '';

  constructor(
    canvas: HTMLCanvasElement,
    onHudChange: HudListener,
    onExitConsole: () => void,
    options?: EngineOptions
  ) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('2D canvas context unavailable');
    }
    this.ctx = ctx;
    this.onHudChange = onHudChange;
    this.onExitConsole = onExitConsole;
    this.routesV2Enabled = options?.routesV2 ?? isRoutesV2Enabled();

    this.input = new GameInputController({
      onTogglePauseOrStart: () => this.handlePauseOrStartKey(),
      onRequestRestart: () => {
        if (this.isPausablePhase()) {
          this.pause();
        }
      },
      onEscape: () => this.handleEscapeKey(),
    });

    this.input.attach();
    document.addEventListener('visibilitychange', this.handleVisibility);
    window.addEventListener('blur', this.handleWindowBlur);

    this.loadLevel('world_1_1', false);
    this.emitHud(true);
    this.renderOnce();
    this.syncLoopState();
  }

  public destroy(): void {
    this.destroyed = true;
    this.stopLoop();
    this.input.detach();
    document.removeEventListener('visibilitychange', this.handleVisibility);
    window.removeEventListener('blur', this.handleWindowBlur);
    retroAudio.setGameAudioActive(false);
  }

  public isLoopRunning(): boolean {
    return this.rafId !== null;
  }

  public getSnapshot(): HudSnapshot {
    return this.buildHudSnapshot();
  }

  public setVisible(visible: boolean): void {
    this.visible = visible;
    if (!visible) {
      this.pauseIfPlaying();
    }
    this.syncLoopState();
    if (visible && this.rafId === null) {
      this.renderOnce();
    }
  }

  private isPausablePhase(): boolean {
    return (
      this.phase === 'PLAYING' ||
      this.phase === 'MICRO_GAME' ||
      this.phase === 'LEVEL_TRANSITION'
    );
  }

  public setEngaged(engaged: boolean): void {
    this.input.setEngaged(engaged);
    if (!engaged && this.isPausablePhase()) {
      this.pause();
    }
  }

  public setVirtualControl(control: VirtualControl, active: boolean): void {
    this.input.setVirtualControl(control, active);
  }

  public triggerInteract(): void {
    if (this.phase === 'PLAYING' || this.phase === 'MICRO_GAME') {
      retroAudio.unlock();
      this.checkInteractions(true);
    }
  }

  public setDifficultyMode(mode: DifficultyMode): void {
    if (this.difficultyMode === mode && this.progress.difficultyMode === mode) return;
    this.difficultyMode = mode;
    this.progress.difficultyMode = mode;
    retroAudio.playSfx('select');
    if (this.phase === 'PLAYING' || this.phase === 'MICRO_GAME' || this.phase === 'PAUSED') {
      this.showBanner(
        mode === 'easy'
          ? 'Kolay Mod aktif: Sınırsız deneme ve yumuşak checkpoint dönüşü!'
          : 'Normal Mod aktif: 3 can ile klasik Game Jam meydan okuması.'
      );
    } else {
      this.emitHud(true);
    }
  }

  public startNewGame(): void {
    retroAudio.unlock();
    retroAudio.playSfx('start');
    this.progress = createInitialQuestProgress(this.difficultyMode);
    this.confetti = [];
    this.confettiTimer = 0;
    this.popups = [];
    this.dialog = null;
    this.transitionNextLevel = null;
    this.transitionTimer = 0;
    this.input.setDialogOpen(false);
    this.statusBanner = null;
    this.loadLevel('world_1_1', true);
    this.phase = 'PLAYING';
    this.input.setEngaged(true);
    retroAudio.setGameAudioActive(true, this.level.musicTrack);
    this.showBanner('WORLD 1-1: ? bloğuna vur, düşmanların üstüne zıpla ve hedefini seç!');
    this.emitHud(true);
    this.syncLoopState();
  }

  public restartFullGame(): void {
    this.startNewGame();
  }

  public getMicroConfig(): MicroConfig | null {
    if (!this.progress.selectedGoal || !this.progress.selectedTheme) {
      return null;
    }
    if (this.routesV2Enabled && !this.progress.selectedRoute) {
      return null;
    }
    return {
      version: 2,
      theme: this.progress.selectedTheme,
      goal: this.progress.selectedGoal,
      route: this.routesV2Enabled ? this.progress.selectedRoute! : 'classic',
    };
  }

  public replayMicroGame(): void {
    const config = this.getMicroConfig();
    if (!config || !hasAllFourModules(this.progress.modules)) {
      this.startNewGame();
      return;
    }
    retroAudio.unlock();
    retroAudio.playSfx('start');
    this.confetti = [];
    this.confettiTimer = 0;
    this.dialog = null;
    this.progress.collectedStars.clear();
    this.progress.lives = 3;
    this.progress.jamHours = 36;
    this.loadLevel('micro_game', true);
    this.phase = 'MICRO_GAME';
    this.input.setDialogOpen(false);
    this.input.setEngaged(true);
    this.input.clearAll();
    retroAudio.setGameAudioActive(true, this.level.musicTrack);
    this.showBanner('Mikro oyun yeniden başladı! Kendi tasarımını tekrar test et.');
    this.emitHud(true);
    this.syncLoopState();
  }

  public retryDesignChoices(): void {
    retroAudio.unlock();
    retroAudio.playSfx('select');
    this.confetti = [];
    this.confettiTimer = 0;
    this.dialog = null;
    this.progress.collectedStars.clear();
    this.progress.modules.design = false;
    this.progress.selectedTheme = null;
    this.progress.selectedRoute = null;
    this.progress.lives = 3;
    this.progress.jamHours = 12;
    this.loadLevel('world_1_2', true);
    this.phase = 'PLAYING';
    this.input.setDialogOpen(false);
    this.input.setEngaged(true);
    this.input.clearAll();
    retroAudio.setGameAudioActive(true, this.level.musicTrack);
    this.showBanner(
      this.routesV2Enabled
        ? 'WORLD 1-2: Yeni tema ve rota seçip çıkıştan doğrudan final sahnesine geç!'
        : 'WORLD 1-2: Yeni tema seçip çıkıştan doğrudan final sahnesine geç!'
    );
    this.emitHud(true);
    this.syncLoopState();
  }

  public pause(): void {
    if (this.isPausablePhase()) {
      this.previousPhaseBeforePause = this.phase;
      this.phase = 'PAUSED';
      this.input.clearAll();
      retroAudio.setGameAudioActive(false);
      this.emitHud(true);
      this.syncLoopState();
      this.renderOnce();
    }
  }

  public resume(): void {
    if (this.phase === 'PAUSED') {
      this.phase = this.previousPhaseBeforePause;
      this.input.clearAll();
      this.input.setEngaged(true);
      retroAudio.unlock();
      if (this.phase === 'LEVEL_TRANSITION') {
        retroAudio.setGameAudioActive(false);
      } else {
        retroAudio.setGameAudioActive(true, this.level.musicTrack);
      }
      this.emitHud(true);
      this.syncLoopState();
    }
  }

  public pauseIfPlaying(): void {
    if (this.isPausablePhase()) {
      this.pause();
    }
  }

  public exitToTitle(): void {
    this.dialog = null;
    this.confetti = [];
    this.confettiTimer = 0;
    this.transitionNextLevel = null;
    this.transitionTimer = 0;
    this.statusBanner = null;
    this.input.setDialogOpen(false);
    this.input.setEngaged(false);
    this.input.clearAll();
    this.phase = 'TITLE';
    retroAudio.setGameAudioActive(false);
    this.emitHud(true);
    this.syncLoopState();
    this.renderOnce();
  }

  public closeDialog(): void {
    if (this.phase === 'DIALOG') {
      this.dialog = null;
      this.input.setDialogOpen(false);
      this.phase = this.level.id === 'micro_game' ? 'MICRO_GAME' : 'PLAYING';
      this.input.clearAll();
      this.emitHud(true);
      this.syncLoopState();
    }
  }

  private spawnPopup(x: number, y: number, text: string, color = '#FFD34E'): void {
    this.popups.push({ x, y, vy: -26, life: 0.9, text, color });
  }

  private spawnPowerUpMushroom(x: number, y: number, vx = 44): void {
    const id = `mush_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    this.level.powerUps.push({
      id,
      kind: 'mushroom',
      x,
      y,
      vx,
      vy: -110,
      collected: false,
    });
    retroAudio.playSfx('block');
  }

  public selectDialogOption(optionId: string): void {
    if (!this.dialog) return;
    retroAudio.unlock();

    if (this.dialog.kind === 'goal_terminal') {
      const goal: MicroGoal = optionId === 'stars' ? 'stars' : 'flag';
      this.progress.selectedGoal = goal;
      retroAudio.playSfx('select');
      this.showBanner(
        goal === 'flag'
          ? 'Hedef seçildi: Bayrağa Ulaş! Çıkış borusuna ilerle.'
          : 'Hedef seçildi: 3 Yıldız Topla! Çıkış borusuna ilerle.'
      );
      this.closeDialog();
      return;
    }

    if (this.dialog.kind === 'theme_terminal') {
      const theme: MicroTheme = optionId === 'night' ? 'night' : 'day';
      this.progress.selectedTheme = theme;
      retroAudio.playSfx('select');
      this.checkAndAwardDesignModule();
      this.closeDialog();
      return;
    }

    if (this.dialog.kind === 'route_terminal') {
      const route: MicroRoute = optionId === 'elevated' ? 'elevated' : 'classic';
      this.progress.selectedRoute = route;
      retroAudio.playSfx('select');
      this.checkAndAwardDesignModule();
      this.closeDialog();
      return;
    }

    if (this.dialog.kind === 'bridge_terminal') {
      const applyBridgeRepair = (successBanner: string) => {
        this.progress.bridgeFixed = true;
        if (this.level.bridgeTiles) {
          for (const bt of this.level.bridgeTiles) {
            this.level.grid[bt.row][bt.col] = 'B';
          }
        }
        retroAudio.playSfx('repair');
        this.showBanner(successBanner);
        this.closeDialog();
      };

      if (optionId === 'repair_bridge' || optionId === 'bridge_cond_correct') {
        if (this.progress.codeFragments.size >= 2) {
          applyBridgeRepair(
            optionId === 'bridge_cond_correct'
              ? 'Doğru koşul! Köprü etkinleştirildi — karşıya güvenle geçebilirsin.'
              : 'Köprü onarıldı! Karşıya güvenle geçebilirsin.'
          );
        } else {
          retroAudio.playSfx('select');
          this.showBanner('Önce köprü öncesi 2 kod parçasını topla!');
          this.closeDialog();
        }
        return;
      }

      if (optionId === 'bridge_cond_wrong_zero' || optionId === 'bridge_cond_wrong_infinite') {
        // Safe educational feedback — NEVER costs a life or executes arbitrary code
        retroAudio.playSfx('select');
        const feedback =
          optionId === 'bridge_cond_wrong_zero'
            ? 'Bu koşul kod sayısı 0 iken köprüyü kapatır. 2 kod parçası toplandığında köprüyü açan koşulu seç! (Can kaybı yok)'
            : 'Sonsuz bekleme (while true) köprüyü kilitler. 2 kod parçasını kontrol eden koşulu seç! (Can kaybı yok)';
        this.dialog = { ...this.dialog, note: feedback };
        this.showBanner(feedback);
        return;
      }
      return;
    }

    if (this.dialog.kind === 'gate_terminal') {
      const applyGateOpen = (successBanner: string) => {
        this.progress.gateOpen = true;
        if (this.level.gateTiles) {
          for (const gt of this.level.gateTiles) {
            this.level.grid[gt.row][gt.col] = '.';
          }
        }
        retroAudio.playSfx('repair');
        if (!this.progress.modules.code) {
          this.progress.modules.code = true;
          this.progress.score += 100;
          retroAudio.playSfx('module');
          // Spawn celebratory Power-Up Mushroom right beside the unlocked gate!
          this.spawnPowerUpMushroom(this.player.x + 12, this.player.y - 16, 40);
          this.spawnPopup(this.player.x, this.player.y - 10, 'KOD +100', '#74D378');
          this.showBanner(successBanner);
        } else {
          this.showBanner('Kapı açıldı! Test parkuruna ilerle.');
        }
        this.closeDialog();
      };

      if (optionId === 'open_gate' || optionId === 'gate_cond_correct') {
        if (this.progress.codeFragments.size >= 3) {
          applyGateOpen(
            optionId === 'gate_cond_correct'
              ? 'Doğru koşul! Kapı açıldı ve KOD modülü kazanıldı (+100)!'
              : 'KOD modülü kazanıldı (+100)! Güç Mantarı belirdi!'
          );
        } else {
          retroAudio.playSfx('select');
          this.showBanner('Kapıyı açmak için 3. kod parçasını da topla!');
          this.closeDialog();
        }
        return;
      }

      if (optionId === 'gate_cond_wrong_lt' || optionId === 'gate_cond_wrong_false') {
        // Safe educational feedback — NEVER costs a life or executes arbitrary code
        retroAudio.playSfx('select');
        const feedback =
          optionId === 'gate_cond_wrong_lt'
            ? 'kodParçası < 3 koşulu kapıyı kilitli tutar. 3 parça tamamlandığında açan koşulu seç! (Can kaybı yok)'
            : 'if (false) bloğu hiçbir zaman çalışmaz! 3 kod parçasını doğrulayan koşulu seç! (Can kaybı yok)';
        this.dialog = { ...this.dialog, note: feedback };
        this.showBanner(feedback);
        return;
      }
      return;
    }

    if (this.dialog.kind === 'console_terminal') {
      if (optionId === 'launch_micro') {
        const config = this.getMicroConfig();
        if (!hasAllFourModules(this.progress.modules) || !config) {
          this.showBanner(
            '4 modül ve tüm tasarım tercihleri (hedef, tema' +
              (this.routesV2Enabled ? ', rota' : '') +
              ') tamamlanmadan kartuş çalıştırılamaz!'
          );
          this.closeDialog();
          return;
        }
        this.closeDialog();
        this.triggerTransition(
          'micro_game',
          'KARTUŞ TAKILDI!',
          'Kendi tasarladığın mikro oyun başlıyor...'
        );
      }
    }
  }

  private handlePauseOrStartKey(): void {
    if (this.phase === 'TITLE') {
      this.startNewGame();
    } else if (this.phase === 'PLAYING' || this.phase === 'MICRO_GAME') {
      this.pause();
    } else if (this.phase === 'PAUSED') {
      this.resume();
    }
  }

  private handleEscapeKey(): void {
    if (this.phase === 'DIALOG') {
      this.closeDialog();
      return;
    }
    if (this.phase === 'COMPLETE' || this.phase === 'GAME_OVER') {
      this.exitToTitle();
      this.onExitConsole();
      return;
    }
    this.pauseIfPlaying();
    this.input.setEngaged(false);
    this.onExitConsole();
  }

  private handleVisibility = (): void => {
    if (document.hidden) {
      this.input.clearAll();
      this.pauseIfPlaying();
      if (this.phase === 'DIALOG') {
        retroAudio.setGameAudioActive(false);
      }
      this.stopLoop();
    } else {
      this.syncLoopState();
      if (this.rafId === null) {
        this.renderOnce();
      }
    }
  };

  private handleWindowBlur = (): void => {
    this.input.clearAll();
    this.pauseIfPlaying();
  };

  private loadLevel(levelId: LevelId, resetCheckpoint = true): void {
    if (levelId === 'world_1_1') {
      this.level = createWorld1_1();
    } else if (levelId === 'world_1_2') {
      this.level = createWorld1_2(this.routesV2Enabled);
    } else if (levelId === 'world_1_3') {
      this.level = createWorld1_3();
    } else if (levelId === 'final_stage') {
      this.level = createFinalStage();
    } else {
      const config = this.getMicroConfig();
      const theme: MicroTheme = config?.theme ?? this.progress.selectedTheme ?? 'day';
      const goal: MicroGoal = config?.goal ?? this.progress.selectedGoal ?? 'flag';
      const route: MicroRoute = config?.route ?? (this.routesV2Enabled ? this.progress.selectedRoute ?? 'classic' : 'classic');
      this.level = createMicroGameLevel(theme, goal, route);
    }

    this.player = createPlayerBody(this.level.spawnX, this.level.spawnY, this.progress.poweredUp);
    if (resetCheckpoint) {
      this.progress.checkpointX = this.level.spawnX;
      this.progress.checkpointY = this.level.spawnY;
      this.progress.checkpointReached = false;
    }
    this.cameraX = 0;
    this.popups = [];

    if (levelId === 'world_1_3') {
      if (this.progress.bridgeFixed && this.level.bridgeTiles) {
        for (const bt of this.level.bridgeTiles) this.level.grid[bt.row][bt.col] = 'B';
      }
      if (this.progress.gateOpen && this.level.gateTiles) {
        for (const gt of this.level.gateTiles) this.level.grid[gt.row][gt.col] = '.';
      }
    }
    if (levelId === 'world_1_1' && this.progress.modules.idea && this.level.questionBlockPos) {
      this.level.grid[this.level.questionBlockPos.row][this.level.questionBlockPos.col] = 'U';
    }
  }

  private triggerTransition(nextLevel: LevelId, title: string, subtitle: string): void {
    this.phase = 'LEVEL_TRANSITION';
    this.transitionNextLevel = nextLevel;
    this.transitionTitle = title;
    this.transitionSubtitle = subtitle;
    this.transitionTimer = this.prefersReducedMotion() ? 0.45 : 1.15;
    this.input.clearAll();
    retroAudio.playSfx('level_clear');
    this.emitHud(true);
    this.syncLoopState();
  }

  private checkAndAwardDesignModule(): void {
    const routeReady = !this.routesV2Enabled || this.progress.selectedRoute !== null;
    if (
      !this.progress.modules.design &&
      this.progress.npcsTalked.size >= 3 &&
      this.progress.selectedTheme !== null &&
      routeReady
    ) {
      this.progress.modules.design = true;
      this.progress.score += 100;
      retroAudio.playSfx('module');
      // Spawn reward Power-Up Mushroom when TASARIM module is earned!
      this.spawnPowerUpMushroom(this.player.x + 8, this.player.y - 18, -38);
      this.spawnPopup(this.player.x, this.player.y - 12, 'TASARIM +100', '#FFD34E');
      this.showBanner(
        this.progress.modules.code && this.progress.modules.test
          ? 'Yeni tasarım hazır! Sağdaki yeşil çıkış kapısından final sahnesine geç!'
          : 'TASARIM modülü kazanıldı (+100)! Sağdaki yeşil çıkış kapısından 3. bölüme geç!'
      );
    } else {
      const missingNpcs = this.level.npcs
        .filter((n) => !this.progress.npcsTalked.has(n.id))
        .map((n) => n.name);
      const missingParts: string[] = [];
      if (missingNpcs.length > 0) missingParts.push(`Eksik konuşma: ${missingNpcs.join(', ')}`);
      if (this.progress.selectedTheme === null) missingParts.push('Tema seçimi gerekli');
      if (this.routesV2Enabled && this.progress.selectedRoute === null) {
        missingParts.push('Rota seçimi gerekli');
      }
      if (missingParts.length > 0) {
        this.showBanner(`Tasarım güncellendi. ${missingParts.join(' · ')}!`);
      } else {
        this.showBanner('Tasarım güncellendi! Sağdaki yeşil çıkış kapısına ilerle.');
      }
    }
  }

  private isExitUnlocked(): boolean {
    switch (this.level.id) {
      case 'world_1_1':
        return this.progress.modules.idea && this.progress.selectedGoal !== null;
      case 'world_1_2':
        return this.progress.modules.design;
      case 'world_1_3':
        return this.progress.modules.code && this.progress.bridgeFixed && this.progress.gateOpen;
      case 'final_stage':
        return false;
      case 'micro_game':
        if (this.progress.selectedGoal === 'stars') {
          return this.progress.collectedStars.size >= this.level.stars.length;
        }
        return true;
    }
  }

  private showBanner(msg: string): void {
    this.statusBanner = msg;
    this.statusBannerTimer = 4.2;
    this.emitHud(true);
  }

  private prefersReducedMotion(): boolean {
    return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  private spawnConfetti(): void {
    if (this.prefersReducedMotion()) {
      this.confetti = [];
      this.confettiTimer = 0;
      return;
    }
    const colors = ['#FFD34E', '#6488FF', '#43A047', '#B94C20', '#FFF1C1'];
    this.confetti = Array.from({ length: 46 }, (_, i) => ({
      x: (i * 19) % VIEW_WIDTH,
      y: -10 - (i % 6) * 14,
      vx: ((i % 5) - 2) * 14,
      vy: 48 + (i % 4) * 18,
      color: colors[i % colors.length],
    }));
    this.confettiTimer = 2.6;
  }

  private shouldRunLoop(): boolean {
    if (this.phase === 'PLAYING' || this.phase === 'MICRO_GAME' || this.phase === 'LEVEL_TRANSITION') {
      return true;
    }
    if (
      this.phase === 'COMPLETE' &&
      !this.prefersReducedMotion() &&
      this.confetti.length > 0 &&
      this.confettiTimer > 0
    ) {
      return true;
    }
    return false;
  }

  private renderOnce(): void {
    if (this.destroyed) return;
    renderGameFrame(this.ctx, {
      level: this.level,
      player: this.player,
      progress: this.progress,
      cameraX: this.cameraX,
      time: this.time,
      exitUnlocked: this.isExitUnlocked(),
      nearbyPrompt: this.nearbyPrompt,
      confetti: this.confetti,
      popups: this.popups,
      reducedMotion: this.prefersReducedMotion(),
    });
  }

  private syncLoopState(): void {
    const tabHidden = typeof document !== 'undefined' && document.hidden;
    if (!this.destroyed && this.visible && !tabHidden && this.shouldRunLoop()) {
      this.startLoop();
    } else {
      this.stopLoop();
    }
  }

  private stopLoop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.accumulator = 0;
  }

  private startLoop(): void {
    if (this.rafId !== null || this.destroyed) return;
    this.accumulator = 0;
    this.lastRafTime = performance.now();
    const frame = (now: number) => {
      if (this.destroyed) {
        this.rafId = null;
        return;
      }
      if (!this.visible || (typeof document !== 'undefined' && document.hidden) || !this.shouldRunLoop()) {
        this.rafId = null;
        this.renderOnce();
        return;
      }

      const rawDt = (now - this.lastRafTime) / 1000;
      this.lastRafTime = now;
      const clampedDt = Math.min(MAX_FRAME_DT, Math.max(0, rawDt));

      this.accumulator += clampedDt;
      while (this.accumulator >= FIXED_DT) {
        this.fixedUpdate(FIXED_DT);
        this.accumulator -= FIXED_DT;
        if (!this.shouldRunLoop()) {
          this.accumulator = 0;
          break;
        }
      }

      this.renderOnce();

      if (!this.destroyed && this.visible && !(typeof document !== 'undefined' && document.hidden) && this.shouldRunLoop()) {
        this.rafId = requestAnimationFrame(frame);
      } else {
        this.rafId = null;
      }
    };

    this.rafId = requestAnimationFrame(frame);
  }

  private fixedUpdate(dt: number): void {
    this.time += dt;

    if (this.statusBannerTimer > 0) {
      this.statusBannerTimer -= dt;
      if (this.statusBannerTimer <= 0) {
        this.statusBanner = null;
        this.emitHud(false);
      }
    }

    // Update floating score/powerup popups
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const p = this.popups[i];
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) this.popups.splice(i, 1);
    }

    if (this.phase === 'COMPLETE' && this.confetti.length > 0) {
      this.confettiTimer -= dt;
      for (const c of this.confetti) {
        c.x += c.vx * dt;
        c.y += c.vy * dt;
      }
      if (this.confettiTimer <= 0) {
        this.confetti = [];
        this.confettiTimer = 0;
        this.stopLoop();
        this.renderOnce();
      }
      return;
    }

    if (this.phase === 'LEVEL_TRANSITION') {
      this.transitionTimer -= dt;
      if (this.transitionTimer <= 0 && this.transitionNextLevel) {
        const next = this.transitionNextLevel;
        this.transitionNextLevel = null;
        this.loadLevel(next, true);
        this.phase = next === 'micro_game' ? 'MICRO_GAME' : 'PLAYING';
        retroAudio.setGameAudioActive(true, this.level.musicTrack);
        this.emitHud(true);
      }
      return;
    }

    if (this.phase !== 'PLAYING' && this.phase !== 'MICRO_GAME') {
      return;
    }

    this.progress.elapsedSeconds += dt;

    const inputFrame = this.input.consumeFrame();
    const events = stepPhysics(this.player, this.level, inputFrame, dt);

    if (events.jumped) {
      retroAudio.playSfx('jump');
    }

    if (events.bumpedQuestionBlock) {
      this.handleQuestionBlockHit();
    }

    if (events.bumpedPowerBlock) {
      this.handlePowerBlockHit(events.bumpedPowerBlock.col, events.bumpedPowerBlock.row);
    }

    if (events.stompedEnemyPos) {
      this.progress.score += 50;
      this.progress.enemiesStomped += 1;
      retroAudio.playSfx('stomp');
      this.spawnPopup(events.stompedEnemyPos.x - 6, events.stompedEnemyPos.y - 6, '+50', '#74D378');
      this.showBanner('Düşman etkisizleştirildi (+50)! Üstten zıplayarak devam et!');
      this.emitHud(true);
    }

    if (events.fellInPit) {
      this.handlePlayerDamage(true);
      return;
    }

    if (events.hitBug) {
      this.handlePlayerDamage(false);
      return;
    }

    const targetCamX = Math.max(
      0,
      Math.min(this.level.cols * TILE_SIZE - VIEW_WIDTH, this.player.x - VIEW_WIDTH * 0.36)
    );
    this.cameraX += (targetCamX - this.cameraX) * Math.min(1, dt * 8);

    this.checkCollectibles();
    this.checkCheckpoint();
    this.checkInteractions(inputFrame.interactPressed);
    this.checkExit();

    this.emitHud(false);
  }

  private handleQuestionBlockHit(): void {
    if (this.level.id === 'world_1_1' && this.level.questionBlockPos) {
      const { col, row } = this.level.questionBlockPos;
      if (this.level.grid[row][col] === 'Q') {
        this.level.grid[row][col] = 'U';
        retroAudio.playSfx('block');
        if (!this.progress.modules.idea) {
          this.progress.modules.idea = true;
          this.progress.score += 100;
          retroAudio.playSfx('module');
          // Pop out a classic Power-Up Mushroom right on top of the ? block!
          this.spawnPowerUpMushroom(col * TILE_SIZE + 2, (row - 1) * TILE_SIZE, 42);
          this.spawnPopup(col * TILE_SIZE, (row - 1) * TILE_SIZE - 4, 'FİKİR +100', '#FFD34E');
          this.showBanner('FİKİR modülü kazanıldı (+100)! Güç Mantarını yakala ve büyü!');
        }
      }
    }
  }

  private handlePowerBlockHit(col: number, row: number): void {
    const key = `${this.level.id}_${col}_${row}`;
    if (this.level.grid[row][col] === 'M') {
      this.level.grid[row][col] = 'U';
      this.progress.usedPowerBlocks.add(key);
      // In World 1-3, slide left toward safe ground instead of right into the bridge chasm
      const dirVx = this.level.id === 'world_1_3' ? -44 : 46;
      this.spawnPowerUpMushroom(col * TILE_SIZE + 2, (row - 1) * TILE_SIZE, dirVx);
      this.spawnPopup(col * TILE_SIZE - 4, (row - 1) * TILE_SIZE - 4, 'MANTAR!', '#FF8A65');
      this.showBanner('Güç Mantarı çıktı! Yakala ve SÜPER moda geç!');
    }
  }

  private handlePlayerDamage(isPit: boolean): void {
    // Classic NES Power-Up shield: enemy hit shrinks Super Dev back to normal instead of costing a life!
    if (!isPit && this.progress.poweredUp) {
      this.progress.poweredUp = false;
      setPlayerPowerSize(this.player, false);
      this.player.invulnTimer = 2.0;
      this.player.vy = -140;
      retroAudio.playSfx('shrink');
      this.spawnPopup(this.player.x, this.player.y - 8, 'KALKAN KORUDU!', '#FFF1C1');
      this.showBanner('Güç Mantarı seni korudu! Normal boyuta döndün.');
      this.emitHud(true);
      return;
    }

    // Easy Mode ("Kolay Mod"): unlimited attempts, gentle return to last checkpoint without GAME OVER
    if (this.difficultyMode === 'easy') {
      retroAudio.playSfx('shrink');
      if (isPit && this.progress.poweredUp) {
        this.progress.poweredUp = false;
        setPlayerPowerSize(this.player, false);
      }
      this.player.x = this.progress.checkpointX;
      this.player.y = this.progress.checkpointY;
      this.player.vx = 0;
      this.player.vy = 0;
      this.player.invulnTimer = 2.0;
      this.spawnPopup(this.player.x, this.player.y - 8, 'CHECKPOINT', '#74D378');
      this.showBanner(
        isPit
          ? 'Kolay Mod: Güvenli noktaya (checkpoint) döndün — sınırsız deneme!'
          : 'Kolay Mod: Checkpoint noktasına güvenle döndün — devam et!'
      );
      this.emitHud(true);
      return;
    }

    retroAudio.playSfx('hurt');
    this.progress.poweredUp = false;
    setPlayerPowerSize(this.player, false);
    this.progress.lives -= 1;

    if (this.progress.lives <= 0) {
      this.progress.lives = 0;
      this.phase = 'GAME_OVER';
      this.input.clearAll();
      retroAudio.setGameAudioActive(false);
      retroAudio.playSfx('game_over');
      this.emitHud(true);
      this.syncLoopState();
      this.renderOnce();
      return;
    }

    this.player.x = this.progress.checkpointX;
    this.player.y = this.progress.checkpointY;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.invulnTimer = 1.6;
    this.showBanner(`Can azaldı! Güvenli noktadan devam ediyorsun (${this.progress.lives} can kaldı).`);
    this.emitHud(true);
  }

  private checkCollectibles(): void {
    // Power-Up Mushrooms
    for (const p of this.level.powerUps) {
      if (p.collected) continue;
      if (rectsOverlap(this.player.x, this.player.y, this.player.w, this.player.h, p.x, p.y, 12, 12)) {
        p.collected = true;
        this.progress.score += 50;
        if (!this.progress.poweredUp) {
          this.progress.poweredUp = true;
          setPlayerPowerSize(this.player, true);
          this.spawnPopup(this.player.x - 4, this.player.y - 10, 'SÜPER MOD!', '#FFD34E');
          this.showBanner('SÜPER GELİŞTİRİCİ! Büyüdün, hızlandın ve ekstra darbe kalkanı kazandın (+50)!');
        } else {
          this.spawnPopup(this.player.x, this.player.y - 10, 'BONUS +50', '#FFD34E');
          this.showBanner('Ekstra Güç Mantarı bonusu (+50)!');
        }
        retroAudio.playSfx('powerup');
        this.emitHud(true);
      }
    }

    // Coins (+10, never double-counted)
    for (const coin of this.level.coins) {
      if (this.progress.collectedCoins.has(coin.id)) continue;
      if (rectsOverlap(this.player.x, this.player.y, this.player.w, this.player.h, coin.x, coin.y, 8, 8)) {
        this.progress.collectedCoins.add(coin.id);
        this.progress.score += 10;
        retroAudio.playSfx('coin');
        this.spawnPopup(coin.x, coin.y - 4, '+10', '#FFD34E');
        this.emitHud(true);
      }
    }

    // Code fragments (World 1-3)
    for (const frag of this.level.codeFragments) {
      if (this.progress.codeFragments.has(frag.id)) continue;
      if (rectsOverlap(this.player.x, this.player.y, this.player.w, this.player.h, frag.x, frag.y, 12, 12)) {
        this.progress.codeFragments.add(frag.id);
        this.progress.score += 25;
        retroAudio.playSfx('coin');
        this.spawnPopup(frag.x, frag.y - 6, '+25', '#74D378');
        this.showBanner(`${frag.label} toplandı! (${this.progress.codeFragments.size}/3)`);
      }
    }

    // Stars (Micro-Game star goal)
    for (const star of this.level.stars) {
      if (this.progress.collectedStars.has(star.id)) continue;
      if (rectsOverlap(this.player.x, this.player.y, this.player.w, this.player.h, star.x, star.y, 12, 12)) {
        this.progress.collectedStars.add(star.id);
        this.progress.score += 30;
        retroAudio.playSfx('coin');
        this.spawnPopup(star.x, star.y - 6, 'YILDIZ +30', '#FFD34E');
        const count = this.progress.collectedStars.size;
        this.showBanner(
          count >= this.level.stars.length
            ? '3/3 Yıldız toplandı! Çıkış kapısına ulaş!'
            : `Yıldız toplandı (${count}/${this.level.stars.length})!`
        );
      }
    }
  }

  private checkCheckpoint(): void {
    if (!this.level.checkpoint || this.progress.checkpointReached) return;
    const cp = this.level.checkpoint;
    if (rectsOverlap(this.player.x, this.player.y, this.player.w, this.player.h, cp.x, cp.y - 8, 16, 24)) {
      this.progress.checkpointReached = true;
      this.progress.checkpointX = cp.x;
      this.progress.checkpointY = cp.y - 4;
      retroAudio.playSfx('select');
      this.showBanner('Kontrol noktası kaydedildi!');
    }
  }

  private checkInteractions(interactPressed: boolean): void {
    this.nearbyPrompt = null;
    this.interactHint = null;

    for (const npc of this.level.npcs) {
      if (rectsOverlap(this.player.x - 14, this.player.y - 6, this.player.w + 28, this.player.h + 12, npc.x, npc.y, 14, 16)) {
        this.nearbyPrompt = { x: npc.x + 2, y: npc.y, text: 'E' };
        this.interactHint = `${npc.name} ile konuşmak için E tuşuna bas`;
        if (interactPressed) {
          this.progress.npcsTalked.add(npc.id);
          retroAudio.playSfx('select');
          this.checkAndAwardDesignModule();
          this.openDialog({
            kind: 'npc',
            speaker: `${npc.name} (${npc.role})`,
            title: npc.name,
            body: npc.speech,
            note: 'Temsili takım rolleri — gerçek kamp katılımcı dağılımı değildir.',
          });
        }
        return;
      }
    }

    for (const term of this.level.terminals) {
      if (rectsOverlap(this.player.x - 14, this.player.y - 6, this.player.w + 28, this.player.h + 12, term.x, term.y, 16, 16)) {
        this.nearbyPrompt = { x: term.x + 3, y: term.y, text: 'E' };
        this.interactHint = `${term.label} için E tuşuna bas`;
        if (interactPressed) {
          this.openTerminalDialog(term.id);
        }
        return;
      }
    }
  }

  private openDialog(dialog: ActiveDialog): void {
    this.dialog = dialog;
    this.phase = 'DIALOG';
    this.input.setDialogOpen(true);
    this.emitHud(true);
    this.syncLoopState();
    this.renderOnce();
  }

  private openTerminalDialog(termId: LevelDefinition['terminals'][number]['id']): void {
    retroAudio.playSfx('select');
    if (termId === 'goal_terminal') {
      this.openDialog({
        kind: 'goal_terminal',
        speaker: 'WORLD 1-1 · HEDEF TERMİNALİ',
        title: 'Final Oyununun Hedefini Seç',
        body: 'Bu tercih FINAL WORLD içinde oynayacağın gerçek mikro oyunun kazanma koşulunu belirler. İstediğin zaman değiştirebilirsin.',
        choices: [
          {
            id: 'flag',
            label: 'Bayrağa Ulaş',
            description: 'Engelleri aşarak bölüm sonundaki bayrak direğine ulaş.',
            active: this.progress.selectedGoal === 'flag',
          },
          {
            id: 'stars',
            label: '3 Yıldız Topla ve Çıkışa Ulaş',
            description: 'Parkurdaki 3 yıldızı toplayıp kilitli çıkış kapısını aç.',
            active: this.progress.selectedGoal === 'stars',
          },
        ],
      });
      return;
    }

    if (termId === 'route_terminal') {
      this.openDialog({
        kind: 'route_terminal',
        speaker: 'WORLD 1-2 · ROTA TERMİNALİ',
        title: 'Final Parkur Rotasını Seç',
        body: 'Seçtiğin parkur rotası FINAL WORLD mikro oyununun gerçek platform mimarisini ve zıplama temposunu değiştirir.',
        note: `Takım görüşmeleri: ${this.progress.npcsTalked.size}/3 · Tema: ${
          this.progress.selectedTheme === 'day'
            ? 'Gündüz'
            : this.progress.selectedTheme === 'night'
              ? 'Gece'
              : 'seçilmedi'
        }`,
        choices: [
          {
            id: 'classic',
            label: 'Rota A: Klasik Parkur',
            description: 'Dengeli zemin boşlukları ve orta yükseklikte klasik 8-bit platform akışı.',
            active: this.progress.selectedRoute === 'classic',
          },
          {
            id: 'elevated',
            label: 'Rota B: Yükselen Platformlar',
            description: 'Kademeli yüksek gökyüzü terasları ve üst rota yıldız yerleşimi.',
            active: this.progress.selectedRoute === 'elevated',
          },
        ],
      });
      return;
    }

    if (termId === 'theme_terminal') {
      this.openDialog({
        kind: 'theme_terminal',
        speaker: 'WORLD 1-2 · TEMA TERMİNALİ',
        title: 'Final Oyununun Atmosferini Seç',
        body: 'Seçtiğin tema FINAL WORLD mikro oyununun gökyüzü, renk paleti ve platform görünümünü gerçekten değiştirir.',
        note:
          `Takım görüşmeleri: ${this.progress.npcsTalked.size}/3 tamamlandı.` +
          (this.routesV2Enabled
            ? ` · Rota: ${
                this.progress.selectedRoute === 'elevated'
                  ? 'Yükselen'
                  : this.progress.selectedRoute === 'classic'
                    ? 'Klasik'
                    : 'seçilmedi'
              }`
            : ''),
        choices: [
          {
            id: 'day',
            label: 'Gündüz (Overworld)',
            description: 'Açık mavi gökyüzü (#6488FF), beyaz bulutlar ve sıcak tuğla zemin.',
            active: this.progress.selectedTheme === 'day',
            previewColor: '#6488FF',
          },
          {
            id: 'night',
            label: 'Gece (Yıldızlı Gökyüzü)',
            description: 'Koyu gece gökyüzü (#141426), hilal ay ve altın vurgulu platformlar.',
            active: this.progress.selectedTheme === 'night',
            previewColor: '#141426',
          },
        ],
      });
      return;
    }

    if (termId === 'bridge_terminal') {
      const ready = this.progress.codeFragments.size >= 2;
      this.openDialog({
        kind: 'bridge_terminal',
        speaker: 'WORLD 1-3 · KÖPRÜ TERMİNALİ',
        title: 'Hata #1: Eksik Köprü Modülü',
        body: this.progress.bridgeFixed
          ? 'Köprü zaten onarıldı ve aktif! Karşıya güvenle geçebilirsin.'
          : ready
            ? this.routesV2Enabled
              ? '2 kod parçası hazır! Köprüyü etkinleştiren doğru koşul ifadesini seç (yanlış seçim can kaybettirmez).'
              : '2 kod parçası hazır. Terminalden köprü geometrisini etkinleştirerek boşluğu kapatabilirsin.'
            : `Köprüyü onarmak için 2 kod parçası gerekiyor (Toplanan: ${this.progress.codeFragments.size}/2). Yanlış giriş can kaybettirmez.`,
        choices: this.progress.bridgeFixed
          ? []
          : !ready
            ? [
                {
                  id: 'repair_bridge',
                  label: 'ÖNCE 2 KOD PARÇASI TOPLA',
                  description: 'Köprü bloklarını sahneye ekler ve yolu açar.',
                  disabled: true,
                },
              ]
            : this.routesV2Enabled
              ? [
                  {
                    id: 'bridge_cond_correct',
                    label: 'if (kodParçası >= 2) → Köprüyü aç',
                    description: '2 veya daha fazla kod parçası varsa köprü bloklarını etkinleştirir.',
                  },
                  {
                    id: 'bridge_cond_wrong_zero',
                    label: 'if (kodParçası == 0) → Köprüyü kapat',
                    description: 'Kod parçası yokken köprüyü kapalı tutar.',
                  },
                  {
                    id: 'bridge_cond_wrong_infinite',
                    label: 'while (true) → Köprüyü beklet',
                    description: 'Sürekli bekleme döngüsünde kalır.',
                  },
                ]
              : [
                  {
                    id: 'repair_bridge',
                    label: 'KÖPRÜYÜ ETKİNLEŞTİR',
                    description: 'Köprü bloklarını sahneye ekler ve yolu açar.',
                    disabled: false,
                  },
                ],
      });
      return;
    }

    if (termId === 'gate_terminal') {
      const ready = this.progress.codeFragments.size >= 3;
      this.openDialog({
        kind: 'gate_terminal',
        speaker: 'WORLD 1-3 · KAPI TERMİNALİ',
        title: 'Hata #2: Kilitli Çıkış Kapısı',
        body: this.progress.gateOpen
          ? 'Kapı açık! Güvenli test parkuruna ilerleyip TEST bayrağına ulaş.'
          : ready
            ? this.routesV2Enabled
              ? '3/3 kod parçası hazır! Kapıyı açıp KOD modülünü kazandıracak doğru koşulu seç (yanlış seçim can kaybettirmez).'
              : '3/3 kod parçası hazır! Kapıyı açtığında KOD modülü kartuşuna eklenir.'
            : `Kapıyı açmak için 3. kod parçasını da toplamalısın (Toplanan: ${this.progress.codeFragments.size}/3).`,
        choices: this.progress.gateOpen
          ? []
          : !ready
            ? [
                {
                  id: 'open_gate',
                  label: '3. KOD PARÇASI GEREKLİ',
                  description: 'Kapı bloklarını kaldırır ve test parkurunu açar.',
                  disabled: true,
                },
              ]
            : this.routesV2Enabled
              ? [
                  {
                    id: 'gate_cond_wrong_lt',
                    label: 'if (kodParçası < 3) → Kapıyı kilitle',
                    description: '3 parçadan azsa kapıyı kilitli bırakır.',
                  },
                  {
                    id: 'gate_cond_correct',
                    label: 'if (kodParçası >= 3) → Kapıyı aç',
                    description: '3/3 kod parçası tamamlanınca kapı bloklarını kaldırır ve KOD modülünü verir.',
                  },
                  {
                    id: 'gate_cond_wrong_false',
                    label: 'if (false) → Kapıyı aç',
                    description: 'Koşul her zaman yanlış olduğu için asla çalışmaz.',
                  },
                ]
              : [
                  {
                    id: 'open_gate',
                    label: 'KAPIYI AÇ VE KOD MODÜLÜNÜ AL',
                    description: 'Kapı bloklarını kaldırır ve test parkurunu açar.',
                    disabled: false,
                  },
                ],
      });
      return;
    }

    if (termId === 'console_terminal') {
      const config = this.getMicroConfig();
      const ready = hasAllFourModules(this.progress.modules) && config !== null;
      const themeText = config?.theme === 'night' ? 'Gece' : config?.theme === 'day' ? 'Gündüz' : 'seçilmedi';
      const goalText =
        config?.goal === 'stars'
          ? '3 Yıldız Topla + Çıkış'
          : config?.goal === 'flag'
            ? 'Bayrağa Ulaş'
            : 'seçilmedi';
      const routeText =
        config?.route === 'elevated'
          ? 'Yükselen Platformlar'
          : config?.route === 'classic'
            ? 'Klasik Parkur'
            : 'seçilmedi';
      this.openDialog({
        kind: 'console_terminal',
        speaker: 'FINAL WORLD · SUNUM KONSOLU',
        title: 'Kartuşu Konsola Yerleştir',
        body: ready
          ? `FİKİR, TASARIM, KOD ve TEST modülleri tamam! Seçtiğin "${themeText}" teması${
              this.routesV2Enabled ? `, "${routeText}" rotası` : ''
            } ve "${goalText}" hedefiyle kendi mikro oyununu şimdi oyna.`
          : 'Tüm 4 modül ve tasarım tercihleri tamamlanmadan kartuş başlatılamaz.',
        choices: [
          {
            id: 'launch_micro',
            label: 'KARTUŞU TAK VE MİKRO OYUNU BAŞLAT',
            description: '15–25 saniyelik gerçek oynanabilir final bölümünü açar.',
            disabled: !ready,
          },
        ],
      });
    }
  }

  private checkExit(): void {
    const ex = this.level.exit;
    if (!rectsOverlap(this.player.x, this.player.y, this.player.w, this.player.h, ex.x, ex.y - 16, 22, 48)) {
      return;
    }

    if (this.level.id === 'world_1_1') {
      if (!this.progress.modules.idea) {
        this.showBanner('Önce ? bloğuna vurup FİKİR modülünü almalısın!');
        return;
      }
      if (!this.progress.selectedGoal) {
        this.showBanner('Önce HEDEF TERMİNALİ (E) ile final oyun hedefini seç!');
        return;
      }
      this.progress.jamHours = 12;
      this.triggerTransition('world_1_2', 'WORLD 1-2 — BUILD YOUR TEAM', 'Takımınla tanış ve oyun temasını seç!');
      return;
    }

    if (this.level.id === 'world_1_2') {
      if (!this.progress.modules.design) {
        const missingNpcs = this.level.npcs
          .filter((n) => !this.progress.npcsTalked.has(n.id))
          .map((n) => n.name);
        const parts: string[] = [];
        if (missingNpcs.length > 0) {
          parts.push(`Konuşmadığın ekip üyesi: ${missingNpcs.join(', ')}`);
        }
        if (this.routesV2Enabled && this.progress.selectedRoute === null) {
          parts.push('ROTA TERMİNALİ (E) ile parkur rotası seç');
        }
        if (this.progress.selectedTheme === null) {
          parts.push('TEMA TERMİNALİ (E) ile Gündüz/Gece teması seç');
        }
        this.showBanner(`Çıkış kilitli! ${parts.join(' · ')}.`);
        return;
      }
      if (this.progress.modules.code && this.progress.modules.test) {
        this.progress.jamHours = 36;
        this.triggerTransition(
          'final_stage',
          'FINAL WORLD — YENİ TASARIM HAZIR',
          'Yeni tema ve rota tercihlerinle kartuşunu konsola tak!'
        );
        return;
      }
      this.progress.jamHours = 24;
      this.triggerTransition(
        'world_1_3',
        'WORLD 1-3 — THE DEBUG DUNGEON',
        'Kod parçalarını topla, hataları onar ve test bayrağına ulaş!'
      );
      return;
    }

    if (this.level.id === 'world_1_3') {
      if (!this.progress.modules.code) {
        this.showBanner('Önce köprü ve kapıyı onarıp KOD modülünü kazanmalısın!');
        return;
      }
      if (!this.progress.modules.test) {
        this.progress.modules.test = true;
        this.progress.score += 100;
        retroAudio.playSfx('module');
      }
      if (!hasAllFourModules(this.progress.modules)) {
        this.showBanner('Final açılması için 4 modülün tamamı gerekli!');
        return;
      }
      this.progress.jamHours = 36;
      this.triggerTransition(
        'final_stage',
        'FINAL WORLD — GAME READY',
        '4 modül tamam! Kartuşunu konsola tak ve kendi oyununu test et.'
      );
      return;
    }

    if (this.level.id === 'final_stage') {
      this.showBanner('Önce sahnedeki OYUN KONSOLU (E) ile 4 modüllü kartuşunu tak!');
      return;
    }

    if (this.level.id === 'micro_game') {
      if (this.progress.selectedGoal === 'stars' && this.progress.collectedStars.size < this.level.stars.length) {
        const rem = this.level.stars.length - this.progress.collectedStars.size;
        this.showBanner(`Çıkış kilitli! ${rem} yıldız daha toplamalısın.`);
        return;
      }

      this.progress.score += 200;
      this.progress.jamHours = 48;
      this.highScore = saveHighScore(this.progress.score);
      this.phase = 'COMPLETE';
      this.input.clearAll();
      this.spawnConfetti();
      retroAudio.setGameAudioActive(false);
      retroAudio.playSfx('game_ready');
      this.emitHud(true);
      this.syncLoopState();
      this.renderOnce();
    }
  }

  private buildHudSnapshot(): HudSnapshot {
    return {
      phase: this.phase,
      levelId: this.level.id,
      worldLabel: this.level.worldLabel,
      worldSubtitle: this.level.worldSubtitle,
      jamHours: this.progress.jamHours,
      modules: { ...this.progress.modules },
      score: this.progress.score,
      highScore: this.highScore,
      lives: this.progress.lives,
      difficultyMode: this.difficultyMode,
      routesV2Enabled: this.routesV2Enabled,
      poweredUp: this.progress.poweredUp,
      enemiesStomped: this.progress.enemiesStomped,
      elapsedSeconds: Math.floor(this.progress.elapsedSeconds),
      selectedGoal: this.progress.selectedGoal,
      selectedTheme: this.progress.selectedTheme,
      selectedRoute: this.progress.selectedRoute,
      npcsTalkedCount: this.progress.npcsTalked.size,
      codeFragmentsCollected: this.progress.codeFragments.size,
      bridgeFixed: this.progress.bridgeFixed,
      gateOpen: this.progress.gateOpen,
      microStarsCollected: this.progress.collectedStars.size,
      microStarsTotal: this.level.stars.length,
      interactHint: this.interactHint,
      statusBanner: this.statusBanner,
      dialog: this.dialog,
      transitionTitle: this.transitionTitle,
      transitionSubtitle: this.transitionSubtitle,
    };
  }

  private emitHud(force: boolean): void {
    const snap = this.buildHudSnapshot();
    const hash = `${snap.phase}|${snap.levelId}|${snap.jamHours}|${snap.score}|${snap.lives}|${snap.difficultyMode}|${snap.routesV2Enabled}|${snap.poweredUp}|${snap.enemiesStomped}|${snap.elapsedSeconds}|${snap.modules.idea}${snap.modules.design}${snap.modules.code}${snap.modules.test}|${snap.selectedGoal}|${snap.selectedTheme}|${snap.selectedRoute}|${snap.npcsTalkedCount}|${snap.codeFragmentsCollected}|${snap.microStarsCollected}|${snap.interactHint}|${snap.statusBanner}|${snap.dialog?.title ?? ''}`;
    if (!force && hash === this.lastHudHash) return;
    this.lastHudHash = hash;
    this.onHudChange(snap);
  }
}
