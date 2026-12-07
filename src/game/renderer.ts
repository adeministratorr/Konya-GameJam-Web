import { BugEnemy, LevelDefinition, PowerUpEntity, TILE_SIZE, VIEW_HEIGHT, VIEW_WIDTH } from './levels';
import { PlayerBody } from './physics';
import { QuestProgress } from './questState';

export interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
}

export interface PopParticle {
  x: number;
  y: number;
  vy: number;
  life: number;
  text: string;
  color: string;
}

export interface RenderContextState {
  level: LevelDefinition;
  player: PlayerBody;
  progress: QuestProgress;
  cameraX: number;
  time: number;
  exitUnlocked: boolean;
  nearbyPrompt: { x: number; y: number; text: string } | null;
  confetti: ConfettiPiece[];
  popups: PopParticle[];
  reducedMotion: boolean;
}

export function renderGameFrame(ctx: CanvasRenderingContext2D, state: RenderContextState): void {
  const {
    level,
    player,
    progress,
    time,
    exitUnlocked,
    nearbyPrompt,
    confetti,
    popups,
    reducedMotion,
  } = state;
  const camX = Math.round(state.cameraX);

  ctx.imageSmoothingEnabled = false;

  // 1. Background sky / atmosphere
  drawBackground(ctx, level, camX, time, reducedMotion);

  // 2. Visible tile map
  const startCol = Math.max(0, Math.floor(camX / TILE_SIZE) - 1);
  const endCol = Math.min(level.cols - 1, Math.ceil((camX + VIEW_WIDTH) / TILE_SIZE) + 1);

  for (let r = 0; r < level.rows; r++) {
    for (let c = startCol; c <= endCol; c++) {
      const tile = level.grid[r][c];
      if (tile === '.') continue;
      const sx = c * TILE_SIZE - camX;
      const sy = r * TILE_SIZE;
      drawTile(ctx, tile, sx, sy, level.themeStyle, time, r === 11);
    }
  }

  // Missing bridge visual markers in World 1-3 before repair
  if (level.id === 'world_1_3' && !progress.bridgeFixed && level.bridgeTiles) {
    for (const bt of level.bridgeTiles) {
      const sx = bt.col * TILE_SIZE - camX;
      const sy = bt.row * TILE_SIZE;
      ctx.fillStyle = 'rgba(255, 211, 78, 0.25)';
      ctx.fillRect(sx + 2, sy + 2, TILE_SIZE - 4, 3);
      ctx.fillStyle = '#E53935';
      ctx.fillRect(sx + 6, sy + 6, 4, 2);
    }
  }

  // 3. Checkpoint flag
  if (level.checkpoint) {
    const cx = Math.round(level.checkpoint.x - camX);
    const cy = Math.round(level.checkpoint.y);
    drawCheckpoint(ctx, cx, cy, progress.checkpointReached);
  }

  // 4. Exit (pipe / door / flag)
  drawExit(
    ctx,
    Math.round(level.exit.x - camX),
    Math.round(level.exit.y),
    level.exit.kind,
    exitUnlocked,
    time
  );

  // 5. Terminals (with clear ! / ✓ completion badge)
  for (const term of level.terminals) {
    const tx = Math.round(term.x - camX);
    const ty = Math.round(term.y);
    const done =
      (term.id === 'goal_terminal' && progress.selectedGoal !== null) ||
      (term.id === 'theme_terminal' && progress.selectedTheme !== null) ||
      (term.id === 'route_terminal' && progress.selectedRoute !== null) ||
      (term.id === 'bridge_terminal' && progress.bridgeFixed) ||
      (term.id === 'gate_terminal' && progress.gateOpen);
    drawTerminal(ctx, tx, ty, time, term.id === 'console_terminal', done);
  }

  // 6. NPCs (World 1-2)
  for (const npc of level.npcs) {
    const nx = Math.round(npc.x - camX);
    const ny = Math.round(npc.y);
    const talked = progress.npcsTalked.has(npc.id);
    drawNpc(ctx, nx, ny, npc.color, talked, time);
  }

  // 7. Coins
  for (const coin of level.coins) {
    if (progress.collectedCoins.has(coin.id)) continue;
    const cx = Math.round(coin.x - camX);
    const cy = Math.round(coin.y);
    drawCoin(ctx, cx, cy, time);
  }

  // 8. Code Fragments (World 1-3)
  for (const frag of level.codeFragments) {
    if (progress.codeFragments.has(frag.id)) continue;
    const fx = Math.round(frag.x - camX);
    const fy = Math.round(frag.y + (reducedMotion ? 0 : Math.sin(time * 4) * 2));
    drawCodeFragment(ctx, fx, fy);
  }

  // 9. Stars (Micro-Game Star mode)
  for (const star of level.stars) {
    if (progress.collectedStars.has(star.id)) continue;
    const sx = Math.round(star.x - camX);
    const sy = Math.round(star.y + (reducedMotion ? 0 : Math.sin(time * 4.5 + sx) * 2));
    drawStar(ctx, sx, sy);
  }

  // 10. Power-Up Mushrooms
  for (const powerUp of level.powerUps) {
    if (powerUp.collected) continue;
    drawPowerUpMushroom(ctx, Math.round(powerUp.x - camX), Math.round(powerUp.y), powerUp);
  }

  // 11. Living Enemies (Glitch Bug & Spam Bot)
  for (const bug of level.bugs) {
    if (!bug.alive) continue;
    const bx = Math.round(bug.x - camX);
    const by = Math.round(bug.y);
    drawEnemy(ctx, bx, by, bug, time);
  }

  // 12. Player character (normal or tall SUPER DEV form!)
  const blinkSkip = player.invulnTimer > 0 && Math.floor(time * 16) % 2 === 0;
  if (!blinkSkip) {
    drawPlayer(ctx, Math.round(player.x - camX), Math.round(player.y), player, time);
  }

  // 13. Floating score / powerup popups
  for (const pop of popups) {
    const px = Math.round(pop.x - camX);
    const py = Math.round(pop.y);
    ctx.font = 'bold 7px monospace';
    ctx.fillStyle = '#141426';
    ctx.fillText(pop.text, px + 1, py + 1);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, px, py);
  }

  // 14. Nearby interaction prompt [E]
  if (nearbyPrompt) {
    const px = Math.round(nearbyPrompt.x - camX);
    const py = Math.round(nearbyPrompt.y - 16);
    ctx.fillStyle = '#141426';
    ctx.fillRect(px - 10, py - 2, 24, 11);
    ctx.fillStyle = '#FFD34E';
    ctx.fillRect(px - 9, py - 1, 22, 9);
    ctx.fillStyle = '#141426';
    ctx.font = 'bold 7px monospace';
    ctx.fillText(nearbyPrompt.text, px - 6, py + 6);
  }

  // 15. Confetti (only when !reducedMotion)
  if (!reducedMotion && confetti.length > 0) {
    for (const c of confetti) {
      ctx.fillStyle = c.color;
      ctx.fillRect(Math.round(c.x), Math.round(c.y), 3, 3);
    }
  }
}

function drawBackground(
  ctx: CanvasRenderingContext2D,
  level: LevelDefinition,
  camX: number,
  time: number,
  reducedMotion: boolean
): void {
  const style = level.themeStyle;

  if (style === 'overworld' || style === 'micro_day') {
    ctx.fillStyle = '#6488FF';
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

    const drift = reducedMotion ? 0 : (time * 4) % 120;
    for (let i = 0; i < 6; i++) {
      const cx = Math.round(
        (((i * 110 - camX * 0.2 + drift) % (VIEW_WIDTH + 90)) + VIEW_WIDTH + 90) %
          (VIEW_WIDTH + 90) -
          45
      );
      const cy = 22 + (i % 3) * 18;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(cx + 4, cy, 18, 6);
      ctx.fillRect(cx, cy + 4, 26, 6);
      ctx.fillStyle = '#DCE6FF';
      ctx.fillRect(cx + 2, cy + 9, 22, 2);
    }

    for (let i = 0; i < 7; i++) {
      const hx = Math.round(
        (((i * 100 - camX * 0.4) % (VIEW_WIDTH + 120)) + VIEW_WIDTH + 120) %
          (VIEW_WIDTH + 120) -
          60
      );
      ctx.fillStyle = '#2E7D32';
      ctx.fillRect(hx, 152, 68, 28);
      ctx.fillRect(hx + 8, 140, 52, 16);
      ctx.fillRect(hx + 18, 132, 32, 12);
      ctx.fillStyle = '#43A047';
      ctx.fillRect(hx + 10, 142, 46, 12);
    }
    return;
  }

  if (style === 'micro_night') {
    ctx.fillStyle = '#141426';
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

    for (let i = 0; i < 28; i++) {
      const sx = (i * 47 + Math.round(-camX * 0.1) + 400) % VIEW_WIDTH;
      const sy = 12 + ((i * 29) % 100);
      const bright = !reducedMotion && Math.floor(time * 3 + i) % 4 === 0;
      ctx.fillStyle = bright ? '#FFD34E' : '#FFF1C1';
      ctx.fillRect(sx, sy, bright ? 2 : 1, bright ? 2 : 1);
    }

    ctx.fillStyle = '#FFD34E';
    ctx.fillRect(320, 20, 16, 16);
    ctx.fillStyle = '#141426';
    ctx.fillRect(326, 18, 12, 12);

    for (let i = 0; i < 6; i++) {
      const hx = Math.round(
        (((i * 110 - camX * 0.35) % (VIEW_WIDTH + 120)) + VIEW_WIDTH + 120) %
          (VIEW_WIDTH + 120) -
          60
      );
      ctx.fillStyle = '#1E2854';
      ctx.fillRect(hx, 150, 74, 30);
      ctx.fillRect(hx + 12, 138, 50, 14);
    }
    return;
  }

  if (style === 'workshop' || style === 'stage') {
    ctx.fillStyle = style === 'stage' ? '#1E2346' : '#1E2B58';
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

    ctx.fillStyle = '#243F89';
    ctx.fillRect(0, 136, VIEW_WIDTH, 40);
    for (let i = 0; i < 6; i++) {
      const wx = Math.round(i * 96 - ((camX * 0.45) % 96));
      ctx.fillStyle = '#141426';
      ctx.fillRect(wx + 12, 26, 48, 34);
      ctx.fillStyle = style === 'stage' ? '#FFD34E' : '#6488FF';
      ctx.fillRect(wx + 15, 29, 42, 28);
      if (style === 'stage') {
        ctx.fillStyle = '#141426';
        ctx.fillRect(wx + 18, 32, 36, 22);
        ctx.fillStyle = '#74D378';
        ctx.fillRect(wx + 22, 38, 28, 4);
      } else {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(wx + 20, 36, 14, 4);
        ctx.fillStyle = '#141426';
        ctx.fillRect(wx + 35, 29, 2, 28);
      }
    }
    return;
  }

  // Dungeon (World 1-3)
  ctx.fillStyle = '#141426';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = '#1F2F63';
  const offset = Math.round((camX * 0.3) % 32);
  for (let x = -offset; x < VIEW_WIDTH; x += 32) {
    ctx.fillRect(x, 0, 1, VIEW_HEIGHT);
  }
  for (let y = 16; y < VIEW_HEIGHT; y += 32) {
    ctx.fillRect(0, y, VIEW_WIDTH, 1);
  }
  ctx.fillStyle = '#3857B2';
  for (let x = -offset; x < VIEW_WIDTH; x += 64) {
    ctx.fillRect(x - 2, 46, 5, 5);
    ctx.fillRect(x + 30, 110, 5, 5);
  }
}

function drawTile(
  ctx: CanvasRenderingContext2D,
  tile: string,
  x: number,
  y: number,
  theme: LevelDefinition['themeStyle'],
  time: number,
  isTopFloor: boolean
): void {
  if (tile === 'Q' || tile === 'M' || tile === 'U') {
    ctx.fillStyle = '#141426';
    ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
    const pulse = tile !== 'U' && Math.floor(time * 3) % 2 === 0;
    ctx.fillStyle =
      tile === 'U'
        ? '#8D6348'
        : tile === 'M'
          ? pulse
            ? '#FF8A65'
            : '#FFD34E'
          : pulse
            ? '#FFE07D'
            : '#FFD34E';
    ctx.fillRect(x + 1, y + 1, TILE_SIZE - 2, TILE_SIZE - 2);
    ctx.fillStyle = tile === 'U' ? '#5E3D29' : '#C99214';
    ctx.fillRect(x + 1, y + TILE_SIZE - 2, TILE_SIZE - 2, 1);
    ctx.fillRect(x + TILE_SIZE - 2, y + 1, 1, TILE_SIZE - 2);

    if (tile === 'Q') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x + 5, y + 3, 6, 2);
      ctx.fillRect(x + 9, y + 5, 2, 3);
      ctx.fillRect(x + 7, y + 7, 3, 2);
      ctx.fillRect(x + 7, y + 11, 2, 2);
    } else if (tile === 'M') {
      // Power-up mushroom hint icon inside golden block
      ctx.fillStyle = '#E53935';
      ctx.fillRect(x + 4, y + 4, 8, 4);
      ctx.fillStyle = '#FFF1C1';
      ctx.fillRect(x + 5, y + 5, 2, 2);
      ctx.fillRect(x + 9, y + 5, 2, 2);
      ctx.fillRect(x + 6, y + 8, 4, 4);
    }
    return;
  }

  if (tile === 'B') {
    ctx.fillStyle = '#141426';
    ctx.fillRect(x, y, TILE_SIZE, 8);
    ctx.fillStyle = '#43A047';
    ctx.fillRect(x + 1, y + 1, TILE_SIZE - 2, 6);
    ctx.fillStyle = '#FFD34E';
    ctx.fillRect(x + 3, y + 3, TILE_SIZE - 6, 2);
    return;
  }

  if (tile === 'G') {
    ctx.fillStyle = '#141426';
    ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
    ctx.fillStyle = '#B94C20';
    ctx.fillRect(x + 2, y + 1, 4, TILE_SIZE - 2);
    ctx.fillRect(x + 10, y + 1, 4, TILE_SIZE - 2);
    ctx.fillStyle = '#FFD34E';
    ctx.fillRect(x + 6, y + 6, 4, 4);
    return;
  }

  const isDungeon = theme === 'dungeon';
  const isNight = theme === 'micro_night';
  const isWorkshop = theme === 'workshop' || theme === 'stage';

  const mainColor = isDungeon
    ? '#243F89'
    : isNight
      ? '#2C325C'
      : isWorkshop
        ? '#5C4B6E'
        : '#B94C20';
  const darkColor = isDungeon
    ? '#162757'
    : isNight
      ? '#181B36'
      : isWorkshop
        ? '#392C47'
        : '#7D2E0F';
  const lightColor = isDungeon
    ? '#4D70CF'
    : isNight
      ? '#6488FF'
      : isWorkshop
        ? '#8D7AA3'
        : '#DD6F3E';

  ctx.fillStyle = mainColor;
  ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
  ctx.fillStyle = lightColor;
  ctx.fillRect(x, y, TILE_SIZE, 2);
  ctx.fillStyle = darkColor;
  ctx.fillRect(x, y + 7, TILE_SIZE, 2);
  ctx.fillRect(x, y + 15, TILE_SIZE, 1);
  ctx.fillRect(x + 7, y, 2, 8);
  ctx.fillRect(x + 14, y + 8, 2, 8);

  if (isTopFloor && tile === '#' && (theme === 'overworld' || theme === 'micro_day')) {
    ctx.fillStyle = '#43A047';
    ctx.fillRect(x, y, TILE_SIZE, 4);
    ctx.fillStyle = '#74D378';
    ctx.fillRect(x, y, TILE_SIZE, 1);
  }
}

function drawPlayer(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  player: PlayerBody,
  time: number
): void {
  const step = !player.onGround ? 2 : Math.abs(player.vx) > 6 ? Math.floor(player.animTime) % 2 : 0;
  const f = player.facing;

  if (player.poweredUp) {
    // Tall SUPER DEV form (20px tall visually, feet anchored flush with 15px collision box)
    const sy = y + player.h - 20;
    const shimmer = Math.floor(time * 8) % 2 === 0 ? '#FFD34E' : '#FFF1C1';

    // Backpack (upgraded gold-trimmed)
    ctx.fillStyle = '#B94C20';
    ctx.fillRect(f === 1 ? x - 2 : x + 10, sy + 7, 4, 8);
    ctx.fillStyle = shimmer;
    ctx.fillRect(f === 1 ? x - 2 : x + 11, sy + 8, 3, 2);

    // Tall Cap with Golden Visor
    ctx.fillStyle = '#141426';
    ctx.fillRect(x, sy, 12, 4);
    ctx.fillStyle = '#243F89';
    ctx.fillRect(x + 1, sy + 1, 10, 3);
    ctx.fillStyle = shimmer;
    ctx.fillRect(f === 1 ? x + 8 : x, sy + 3, 5, 1);

    // Face
    ctx.fillStyle = '#FFD8B0';
    ctx.fillRect(x + 2, sy + 4, 8, 4);
    ctx.fillStyle = '#141426';
    ctx.fillRect(f === 1 ? x + 8 : x + 3, sy + 5, 1, 2);

    // Upgraded Tall Hoodie (Bright Green + Gold Star Stripe)
    ctx.fillStyle = '#43A047';
    ctx.fillRect(x + 1, sy + 8, 10, 7);
    ctx.fillStyle = shimmer;
    ctx.fillRect(x + 2, sy + 10, 8, 2);
    ctx.fillStyle = '#FFF1C1';
    ctx.fillRect(x + 5, sy + 9, 2, 4);

    // Tall Legs
    ctx.fillStyle = '#243F89';
    if (step === 2) {
      ctx.fillRect(x + 1, sy + 15, 4, 4);
      ctx.fillRect(x + 7, sy + 14, 4, 4);
    } else if (step === 1) {
      ctx.fillRect(x + 1, sy + 15, 4, 5);
      ctx.fillRect(x + 7, sy + 15, 4, 4);
    } else {
      ctx.fillRect(x + 2, sy + 15, 3, 5);
      ctx.fillRect(x + 7, sy + 15, 3, 5);
    }
    return;
  }

  // Normal form (15px tall)
  ctx.fillStyle = '#B94C20';
  ctx.fillRect(f === 1 ? x - 1 : x + 10, y + 5, 3, 6);
  ctx.fillStyle = '#FFD34E';
  ctx.fillRect(f === 1 ? x - 1 : x + 11, y + 6, 2, 1);

  ctx.fillStyle = '#243F89';
  ctx.fillRect(x + 1, y, 10, 3);
  ctx.fillStyle = '#FFD34E';
  ctx.fillRect(f === 1 ? x + 8 : x + 1, y + 2, 4, 1);

  ctx.fillStyle = '#FFD8B0';
  ctx.fillRect(x + 2, y + 3, 8, 3);
  ctx.fillStyle = '#141426';
  ctx.fillRect(f === 1 ? x + 8 : x + 3, y + 4, 1, 1);

  ctx.fillStyle = '#43A047';
  ctx.fillRect(x + 2, y + 6, 8, 5);
  ctx.fillStyle = '#FFF1C1';
  ctx.fillRect(x + 3, y + 7, 6, 1);

  ctx.fillStyle = '#243F89';
  if (step === 2) {
    ctx.fillRect(x + 1, y + 11, 4, 3);
    ctx.fillRect(x + 7, y + 10, 4, 3);
  } else if (step === 1) {
    ctx.fillRect(x + 1, y + 11, 4, 4);
    ctx.fillRect(x + 7, y + 11, 4, 3);
  } else {
    ctx.fillRect(x + 2, y + 11, 3, 4);
    ctx.fillRect(x + 7, y + 11, 3, 4);
  }
}

function drawPowerUpMushroom(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  _item: PowerUpEntity
): void {
  // Original crisp 12x12 pixel Power-Up Mushroom (red/gold cap + cream stem)
  ctx.fillStyle = '#141426';
  ctx.fillRect(x + 2, y, 8, 2);
  ctx.fillRect(x, y + 2, 12, 5);
  ctx.fillRect(x + 2, y + 7, 8, 5);

  ctx.fillStyle = '#E53935';
  ctx.fillRect(x + 3, y + 1, 6, 2);
  ctx.fillRect(x + 1, y + 3, 10, 3);
  // White/gold cap spots
  ctx.fillStyle = '#FFF1C1';
  ctx.fillRect(x + 2, y + 3, 2, 2);
  ctx.fillRect(x + 8, y + 3, 2, 2);
  ctx.fillStyle = '#FFD34E';
  ctx.fillRect(x + 5, y + 2, 2, 2);

  // Cream stem + cute retro eyes
  ctx.fillStyle = '#FFF1C1';
  ctx.fillRect(x + 3, y + 7, 6, 4);
  ctx.fillStyle = '#141426';
  ctx.fillRect(x + 4, y + 8, 1, 2);
  ctx.fillRect(x + 7, y + 8, 1, 2);
}

function drawNpc(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  talked: boolean,
  time: number
): void {
  ctx.fillStyle = '#141426';
  ctx.fillRect(x + 2, y, 10, 3);
  ctx.fillStyle = '#FFD8B0';
  ctx.fillRect(x + 3, y + 3, 8, 4);
  ctx.fillStyle = '#141426';
  ctx.fillRect(x + 5, y + 4, 1, 1);
  ctx.fillRect(x + 8, y + 4, 1, 1);
  ctx.fillStyle = color;
  ctx.fillRect(x + 2, y + 7, 10, 5);
  ctx.fillStyle = '#141426';
  ctx.fillRect(x + 3, y + 12, 3, 4);
  ctx.fillRect(x + 8, y + 12, 3, 4);

  const bob = Math.floor(time * 3) % 2;
  ctx.fillStyle = '#141426';
  ctx.fillRect(x + 4, y - 10 + bob, 7, 7);
  ctx.fillStyle = talked ? '#43A047' : '#FFD34E';
  ctx.fillRect(x + 5, y - 9 + bob, 5, 5);
  ctx.fillStyle = '#141426';
  if (talked) {
    ctx.fillRect(x + 6, y - 7 + bob, 1, 2);
    ctx.fillRect(x + 7, y - 6 + bob, 1, 1);
    ctx.fillRect(x + 8, y - 8 + bob, 1, 2);
  } else {
    ctx.fillRect(x + 7, y - 8 + bob, 1, 2);
    ctx.fillRect(x + 7, y - 5 + bob, 1, 1);
  }
}

function drawTerminal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  isConsole: boolean,
  done: boolean
): void {
  const h = isConsole ? 20 : 16;
  const topY = y + 16 - h;
  ctx.fillStyle = '#141426';
  ctx.fillRect(x, topY, 16, h);
  ctx.fillStyle = isConsole ? '#FFD34E' : '#DCE1EC';
  ctx.fillRect(x + 1, topY + 1, 14, h - 2);
  ctx.fillStyle = '#141426';
  ctx.fillRect(x + 3, topY + 3, 10, 7);
  ctx.fillStyle = Math.floor(time * 4) % 2 === 0 ? '#74D378' : '#6488FF';
  ctx.fillRect(x + 4, topY + 4, 8, 2);
  ctx.fillStyle = '#FFD34E';
  ctx.fillRect(x + 4, topY + 7, 5, 1);

  // Clear overhead status badge (! when action needed, ✓ when completed)
  const bob = Math.floor(time * 3) % 2;
  ctx.fillStyle = '#141426';
  ctx.fillRect(x + 4, topY - 10 + bob, 7, 7);
  ctx.fillStyle = done ? '#43A047' : '#FFD34E';
  ctx.fillRect(x + 5, topY - 9 + bob, 5, 5);
  ctx.fillStyle = '#141426';
  if (done) {
    ctx.fillRect(x + 6, topY - 7 + bob, 1, 2);
    ctx.fillRect(x + 7, topY - 6 + bob, 1, 1);
    ctx.fillRect(x + 8, topY - 8 + bob, 1, 2);
  } else {
    ctx.fillRect(x + 7, topY - 8 + bob, 1, 2);
    ctx.fillRect(x + 7, topY - 5 + bob, 1, 1);
  }
}

function drawCoin(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  const phase = Math.floor(time * 6) % 4;
  const w = phase === 1 || phase === 3 ? 4 : phase === 2 ? 2 : 6;
  const ox = Math.floor((8 - w) / 2);
  ctx.fillStyle = '#141426';
  ctx.fillRect(x + ox - 1, y - 1, w + 2, 10);
  ctx.fillStyle = '#FFD34E';
  ctx.fillRect(x + ox, y, w, 8);
  ctx.fillStyle = '#FFF1C1';
  ctx.fillRect(x + ox, y + 1, 1, 6);
}

function drawCodeFragment(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.fillStyle = '#141426';
  ctx.fillRect(x, y, 12, 12);
  ctx.fillStyle = '#43A047';
  ctx.fillRect(x + 1, y + 1, 10, 10);
  ctx.fillStyle = '#FFF1C1';
  ctx.fillRect(x + 3, y + 4, 2, 4);
  ctx.fillRect(x + 7, y + 4, 2, 4);
  ctx.fillStyle = '#FFD34E';
  ctx.fillRect(x + 5, y + 5, 2, 2);
}

function drawStar(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.fillStyle = '#141426';
  ctx.fillRect(x + 3, y, 6, 12);
  ctx.fillRect(x, y + 3, 12, 6);
  ctx.fillStyle = '#FFD34E';
  ctx.fillRect(x + 4, y + 1, 4, 10);
  ctx.fillRect(x + 1, y + 4, 10, 4);
  ctx.fillStyle = '#FFF1C1';
  ctx.fillRect(x + 5, y + 4, 2, 2);
}

function drawEnemy(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  bug: BugEnemy,
  time: number
): void {
  const legOffset = Math.floor(time * 8) % 2;

  if (bug.kind === 'bot') {
    // Original Spam Bot enemy (purple/orange retro pixel bot with antenna)
    ctx.fillStyle = '#FFD34E';
    ctx.fillRect(x + 5, y - 2, 2, 3);
    ctx.fillStyle = '#141426';
    ctx.fillRect(x + 1, y + 1, 10, 9);
    ctx.fillStyle = '#7E57C2';
    ctx.fillRect(x + 2, y + 2, 8, 7);
    ctx.fillStyle = '#FFD34E';
    ctx.fillRect(x + 3, y + 4, 2, 2);
    ctx.fillRect(x + 7, y + 4, 2, 2);
    ctx.fillStyle = '#FF7043';
    ctx.fillRect(x + 4, y + 7, 4, 1);
    ctx.fillStyle = '#141426';
    ctx.fillRect(x + 1, y + 10 + legOffset, 3, 2);
    ctx.fillRect(x + 8, y + 11 - legOffset, 3, 2);
    return;
  }

  // Glitch Bug enemy (crimson software bug with antennae)
  ctx.fillStyle = '#141426';
  ctx.fillRect(x + 2, y, 2, 2);
  ctx.fillRect(x + 8, y, 2, 2);
  ctx.fillRect(x + 1, y + 2, 10, 8);
  ctx.fillStyle = '#E53935';
  ctx.fillRect(x + 2, y + 3, 8, 6);
  ctx.fillStyle = '#FFD34E';
  ctx.fillRect(x + 3, y + 4, 2, 2);
  ctx.fillRect(x + 7, y + 4, 2, 2);
  ctx.fillStyle = '#141426';
  ctx.fillRect(x, y + 9 + legOffset, 3, 2);
  ctx.fillRect(x + 9, y + 10 - legOffset, 3, 2);
}

function drawCheckpoint(ctx: CanvasRenderingContext2D, x: number, y: number, reached: boolean): void {
  ctx.fillStyle = '#FFF1C1';
  ctx.fillRect(x + 6, y - 6, 2, 22);
  ctx.fillStyle = reached ? '#43A047' : '#B94C20';
  ctx.fillRect(x + 8, y - 6, 9, 6);
  ctx.fillStyle = '#FFD34E';
  ctx.fillRect(x + 5, y - 8, 4, 3);
}

function drawExit(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  kind: 'pipe' | 'door' | 'flag',
  unlocked: boolean,
  time: number
): void {
  if (kind === 'pipe') {
    ctx.fillStyle = '#141426';
    ctx.fillRect(x - 2, y, 24, 32);
    ctx.fillStyle = unlocked ? '#43A047' : '#5E6884';
    ctx.fillRect(x - 1, y + 1, 22, 8);
    ctx.fillRect(x + 1, y + 9, 18, 23);
    ctx.fillStyle = unlocked ? '#74D378' : '#8590AD';
    ctx.fillRect(x + 1, y + 1, 4, 8);
    ctx.fillRect(x + 3, y + 9, 4, 23);
    if (unlocked) drawUnlockedExitArrow(ctx, x + 6, y - 12, time);
    return;
  }

  if (kind === 'flag') {
    ctx.fillStyle = '#141426';
    ctx.fillRect(x + 4, y - 24, 4, 56);
    ctx.fillStyle = '#FFF1C1';
    ctx.fillRect(x + 5, y - 23, 2, 54);
    ctx.fillStyle = '#FFD34E';
    ctx.fillRect(x + 3, y - 27, 6, 5);
    const wave = Math.floor(time * 4) % 2;
    ctx.fillStyle = unlocked ? '#43A047' : '#B94C20';
    ctx.fillRect(x + 7, y - 22, 13 - wave, 9);
    ctx.fillStyle = '#FFD34E';
    ctx.fillRect(x + 10, y - 19, 3, 3);
    return;
  }

  ctx.fillStyle = '#141426';
  ctx.fillRect(x, y, 20, 32);
  ctx.fillStyle = unlocked ? '#43A047' : '#7D2E0F';
  ctx.fillRect(x + 2, y + 2, 16, 30);
  ctx.fillStyle = unlocked ? '#FFD34E' : '#B94C20';
  ctx.fillRect(x + 5, y + 6, 10, 10);
  ctx.fillStyle = '#FFF1C1';
  ctx.fillRect(x + 13, y + 18, 2, 3);
  if (unlocked) drawUnlockedExitArrow(ctx, x + 6, y - 12, time);
}

function drawUnlockedExitArrow(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  const bob = Math.floor(time * 4) % 2 === 0 ? 0 : 2;
  ctx.fillStyle = '#141426';
  ctx.fillRect(x + 1, y + bob - 1, 6, 5);
  ctx.fillRect(x - 1, y + bob + 3, 10, 4);
  ctx.fillStyle = '#74D378';
  ctx.fillRect(x + 2, y + bob, 4, 4);
  ctx.fillRect(x, y + bob + 4, 8, 2);
  ctx.fillRect(x + 2, y + bob + 6, 4, 1);
}
