import { LevelDefinition, TILE_SIZE, TileChar } from './levels';

export interface PlayerBody {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  onGround: boolean;
  coyoteTimer: number; // seconds
  jumpBufferTimer: number; // seconds
  invulnTimer: number; // seconds
  animTime: number;
  poweredUp: boolean;
}

export interface PhysicsInput {
  left: boolean;
  right: boolean;
  jumpPressed: boolean;
  jumpHeld: boolean;
}

export interface PhysicsEvents {
  jumped: boolean;
  bumpedQuestionBlock: boolean;
  bumpedPowerBlock: { col: number; row: number } | null;
  fellInPit: boolean;
  hitBug: boolean;
  stompedEnemyPos: { x: number; y: number } | null;
}

const GRAVITY = 720;
const MAX_FALL_SPEED = 320;
const MOVE_ACCEL = 860;
const MOVE_FRICTION = 940;
const MAX_VX = 112;
const JUMP_VY = -274; // Clears 3 tiles comfortably (~52px max height)
const SUPER_JUMP_VY = -286;
const STOMP_BOUNCE_VY = -195;
const COYOTE_MAX = 0.135; // 135 ms forgiving ledge grace for mobile thumbs
const JUMP_BUFFER_MAX = 0.14; // 140 ms jump buffer for touch responsiveness

export const NORMAL_PLAYER_H = 15;
// Keep physical collision height at 15px (while sprite renders 20px tall visually)
// so Super Dev can always pass cleanly under 1-tile clearance overhangs without soft-locking.
export const SUPER_PLAYER_H = 15;

export function createPlayerBody(x: number, y: number, poweredUp = false): PlayerBody {
  const h = poweredUp ? SUPER_PLAYER_H : NORMAL_PLAYER_H;
  return {
    x,
    y,
    w: 12,
    h,
    vx: 0,
    vy: 0,
    facing: 1,
    onGround: false,
    coyoteTimer: 0,
    jumpBufferTimer: 0,
    invulnTimer: 0,
    animTime: 0,
    poweredUp,
  };
}

export function setPlayerPowerSize(player: PlayerBody, poweredUp: boolean): void {
  if (player.poweredUp === poweredUp) return;
  const oldH = player.h;
  const newH = poweredUp ? SUPER_PLAYER_H : NORMAL_PLAYER_H;
  player.y += oldH - newH;
  player.h = newH;
  player.poweredUp = poweredUp;
}

export function isSolidTile(tile: TileChar | undefined): boolean {
  return (
    tile === '#' ||
    tile === 'P' ||
    tile === 'B' ||
    tile === 'G' ||
    tile === 'Q' ||
    tile === 'M' ||
    tile === 'U'
  );
}

function getTile(level: LevelDefinition, col: number, row: number): TileChar | undefined {
  if (row < 0 || row >= level.rows || col < 0 || col >= level.cols) return undefined;
  return level.grid[row][col];
}

export function stepPhysics(
  player: PlayerBody,
  level: LevelDefinition,
  input: PhysicsInput,
  dt: number
): PhysicsEvents {
  const events: PhysicsEvents = {
    jumped: false,
    bumpedQuestionBlock: false,
    bumpedPowerBlock: null,
    fellInPit: false,
    hitBug: false,
    stompedEnemyPos: null,
  };

  if (player.invulnTimer > 0) {
    player.invulnTimer = Math.max(0, player.invulnTimer - dt);
  }

  // Horizontal movement
  const maxVx = player.poweredUp ? MAX_VX + 8 : MAX_VX;
  const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  if (dir !== 0) {
    player.vx += dir * MOVE_ACCEL * dt;
    if (player.vx > maxVx) player.vx = maxVx;
    if (player.vx < -maxVx) player.vx = -maxVx;
    player.facing = dir > 0 ? 1 : -1;
    player.animTime += dt * 10;
  } else {
    if (Math.abs(player.vx) <= MOVE_FRICTION * dt) {
      player.vx = 0;
    } else {
      player.vx -= Math.sign(player.vx) * MOVE_FRICTION * dt;
    }
    player.animTime += dt * 2;
  }

  // Coyote time & jump buffer
  if (player.onGround) {
    player.coyoteTimer = COYOTE_MAX;
  } else {
    player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
  }

  if (input.jumpPressed) {
    player.jumpBufferTimer = JUMP_BUFFER_MAX;
  } else {
    player.jumpBufferTimer = Math.max(0, player.jumpBufferTimer - dt);
  }

  if (player.jumpBufferTimer > 0 && player.coyoteTimer > 0) {
    player.vy = player.poweredUp ? SUPER_JUMP_VY : JUMP_VY;
    player.onGround = false;
    player.coyoteTimer = 0;
    player.jumpBufferTimer = 0;
    events.jumped = true;
  }

  // Variable jump height (gentle short-hop cut so quick taps still clear 2-tile steps easily)
  if (!input.jumpHeld && player.vy < -175) {
    player.vy *= 0.9;
  }

  // Gravity
  player.vy = Math.min(MAX_FALL_SPEED, player.vy + GRAVITY * dt);

  // Move X & resolve AABB tile collision
  player.x += player.vx * dt;
  const maxWorldX = level.cols * TILE_SIZE - player.w;
  if (player.x < 0) {
    player.x = 0;
    player.vx = 0;
  } else if (player.x > maxWorldX) {
    player.x = maxWorldX;
    player.vx = 0;
  }

  const topRowX = Math.floor((player.y + 1) / TILE_SIZE);
  const bottomRowX = Math.floor((player.y + player.h - 1) / TILE_SIZE);
  if (player.vx > 0) {
    const rightCol = Math.floor((player.x + player.w) / TILE_SIZE);
    for (let r = topRowX; r <= bottomRowX; r++) {
      if (isSolidTile(getTile(level, rightCol, r))) {
        player.x = rightCol * TILE_SIZE - player.w - 0.01;
        player.vx = 0;
        break;
      }
    }
  } else if (player.vx < 0) {
    const leftCol = Math.floor(player.x / TILE_SIZE);
    for (let r = topRowX; r <= bottomRowX; r++) {
      if (isSolidTile(getTile(level, leftCol, r))) {
        player.x = (leftCol + 1) * TILE_SIZE + 0.01;
        player.vx = 0;
        break;
      }
    }
  }

  // Move Y & resolve AABB tile collision
  const prevBottom = player.y + player.h;
  player.y += player.vy * dt;
  player.onGround = false;

  const leftColY = Math.floor((player.x + 1) / TILE_SIZE);
  const rightColY = Math.floor((player.x + player.w - 1) / TILE_SIZE);

  if (player.vy >= 0) {
    const bottomRow = Math.floor((player.y + player.h) / TILE_SIZE);
    for (let c = leftColY; c <= rightColY; c++) {
      if (isSolidTile(getTile(level, c, bottomRow))) {
        player.y = bottomRow * TILE_SIZE - player.h;
        player.vy = 0;
        player.onGround = true;
        break;
      }
    }
  } else {
    const topRow = Math.floor(player.y / TILE_SIZE);
    let hitCeiling = false;
    for (let c = leftColY; c <= rightColY; c++) {
      const tile = getTile(level, c, topRow);
      if (isSolidTile(tile)) {
        hitCeiling = true;
        if (tile === 'Q') {
          events.bumpedQuestionBlock = true;
        } else if (tile === 'M') {
          events.bumpedPowerBlock = { col: c, row: topRow };
        }
      }
    }
    if (hitCeiling) {
      player.y = (topRow + 1) * TILE_SIZE + 0.01;
      player.vy = 18;
    }
  }

  // Pit check
  if (player.y > level.rows * TILE_SIZE + 12) {
    events.fellInPit = true;
  }

  // Update moving Power-Up Mushrooms (gravity + wall bounce)
  for (const p of level.powerUps) {
    if (p.collected) continue;
    p.vy = Math.min(260, p.vy + 620 * dt);
    p.x += p.vx * dt;

    // Wall bounce
    const pw = 12;
    const ph = 12;
    const pRow = Math.floor((p.y + ph * 0.5) / TILE_SIZE);
    if (p.vx > 0) {
      const rc = Math.floor((p.x + pw) / TILE_SIZE);
      if (p.x + pw > level.cols * TILE_SIZE || isSolidTile(getTile(level, rc, pRow))) {
        p.vx = -Math.abs(p.vx);
      }
    } else if (p.vx < 0) {
      const lc = Math.floor(p.x / TILE_SIZE);
      if (p.x < 0 || isSolidTile(getTile(level, lc, pRow))) {
        p.vx = Math.abs(p.vx);
      }
    }

    // Ground landing
    p.y += p.vy * dt;
    const footRow = Math.floor((p.y + ph) / TILE_SIZE);
    const lc2 = Math.floor((p.x + 2) / TILE_SIZE);
    const rc2 = Math.floor((p.x + pw - 2) / TILE_SIZE);
    if (p.vy >= 0 && (isSolidTile(getTile(level, lc2, footRow)) || isSolidTile(getTile(level, rc2, footRow)))) {
      p.y = footRow * TILE_SIZE - ph;
      p.vy = 0;
    }

    if (p.y > level.rows * TILE_SIZE + 20) {
      p.collected = true;
    }
  }

  // Update patrolling enemies & resolve stomp vs damage
  for (const bug of level.bugs) {
    if (!bug.alive) continue;
    bug.x += bug.vx * dt;
    if (bug.x <= bug.minX) {
      bug.x = bug.minX;
      bug.vx = Math.abs(bug.vx);
    } else if (bug.x >= bug.maxX) {
      bug.x = bug.maxX;
      bug.vx = -Math.abs(bug.vx);
    }

    const bugW = 12;
    const bugH = 12;
    const overlap =
      player.x + 1 < bug.x + bugW - 1 &&
      player.x + player.w - 1 > bug.x + 1 &&
      player.y + 1 < bug.y + bugH &&
      player.y + player.h > bug.y + 1;

    if (overlap) {
      // Classic platformer head-stomp check: descending onto upper portion of enemy
      const isStomp = player.vy > 0 && prevBottom <= bug.y + bugH * 0.65;
      if (isStomp) {
        bug.alive = false;
        player.vy = STOMP_BOUNCE_VY;
        player.onGround = false;
        events.stompedEnemyPos = { x: bug.x + 6, y: bug.y + 4 };
      } else if (player.invulnTimer <= 0) {
        events.hitBug = true;
      }
    }
  }

  return events;
}

export function rectsOverlap(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}
