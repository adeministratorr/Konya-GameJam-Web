import React, { useState } from 'react';
import { retroAudio } from '../game/audio';

type SpriteKind = 'hero' | 'goomba' | 'koopa' | 'mushroom' | 'coin' | 'star' | 'piranha' | 'winged';

interface RoamingActor {
  id: string;
  kind: SpriteKind;
  variant?: 'overworld' | 'underground';
  /** Duration in seconds for full patrol loop */
  duration: number;
  /** Negative delay in seconds to stagger starting positions */
  delay: number;
  /** Direction: ltr moves left-to-right then returns; rtl moves right-to-left */
  direction?: 'ltr' | 'rtl' | 'patrol';
  /** Optional scale size class */
  sizeClass?: string;
  /** Vertical offset above floor (for flying coins/stars/winged) */
  elevated?: boolean;
}

function PixelMushroomWalker({ underground = false }: { underground?: boolean }) {
  const cap = underground ? '#2E7D8B' : '#B94C20';
  const capDark = underground ? '#184A54' : '#7D2E0F';
  const body = underground ? '#B8D4E3' : '#FFF1C1';
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className="w-full h-full pixelated" aria-hidden="true">
      {/* Classic 8-bit mushroom-cap critter */}
      <rect x="4" y="2" width="8" height="2" fill={cap} />
      <rect x="2" y="4" width="12" height="3" fill={cap} />
      <rect x="1" y="7" width="14" height="3" fill={cap} />
      <rect x="1" y="9" width="14" height="1" fill={capDark} />
      {/* Angry brows & eyes */}
      <rect x="3" y="5" width="3" height="1" fill="#141426" />
      <rect x="10" y="5" width="3" height="1" fill="#141426" />
      <rect x="4" y="6" width="2" height="2" fill="#FFFFFF" />
      <rect x="10" y="6" width="2" height="2" fill="#FFFFFF" />
      <rect x="5" y="6" width="1" height="2" fill="#141426" />
      <rect x="10" y="6" width="1" height="2" fill="#141426" />
      {/* Stem & waddling feet */}
      <rect x="5" y="10" width="6" height="3" fill={body} />
      <rect x="3" y="13" width="4" height="2" fill="#141426" />
      <rect x="9" y="13" width="4" height="2" fill="#141426" />
    </svg>
  );
}

function PixelShellWalker({ underground = false }: { underground?: boolean }) {
  const shell = underground ? '#243F89' : '#43A047';
  const shellLight = underground ? '#6488FF' : '#74D378';
  const shellDark = underground ? '#142454' : '#256829';
  return (
    <svg viewBox="0 0 16 18" shapeRendering="crispEdges" className="w-full h-full pixelated" aria-hidden="true">
      {/* Head facing right */}
      <rect x="9" y="1" width="5" height="4" fill="#FFD34E" />
      <rect x="12" y="2" width="1" height="2" fill="#141426" />
      <rect x="13" y="3" width="2" height="2" fill="#FFD34E" />
      {/* Neck */}
      <rect x="9" y="5" width="3" height="3" fill="#FFD34E" />
      {/* Shell */}
      <rect x="2" y="5" width="7" height="8" fill="#141426" />
      <rect x="3" y="6" width="5" height="6" fill={shell} />
      <rect x="4" y="7" width="2" height="3" fill={shellLight} />
      <rect x="3" y="11" width="5" height="1" fill={shellDark} />
      {/* Belly */}
      <rect x="8" y="8" width="4" height="5" fill="#FFF1C1" />
      {/* Boots */}
      <rect x="4" y="14" width="4" height="3" fill="#B94C20" />
      <rect x="9" y="14" width="4" height="3" fill="#B94C20" />
    </svg>
  );
}

function PixelWingedShell() {
  return (
    <svg viewBox="0 0 18 18" shapeRendering="crispEdges" className="w-full h-full pixelated" aria-hidden="true">
      {/* Flapping white wing */}
      <rect x="2" y="1" width="5" height="2" fill="#FFFFFF" />
      <rect x="3" y="3" width="4" height="3" fill="#DCE6FF" />
      {/* Red/gold shell */}
      <rect x="4" y="6" width="7" height="7" fill="#141426" />
      <rect x="5" y="7" width="5" height="5" fill="#E53935" />
      <rect x="6" y="8" width="2" height="2" fill="#FF8A65" />
      {/* Head */}
      <rect x="11" y="3" width="5" height="4" fill="#FFD34E" />
      <rect x="14" y="4" width="1" height="2" fill="#141426" />
      <rect x="11" y="7" width="3" height="5" fill="#FFF1C1" />
      {/* Boots */}
      <rect x="6" y="14" width="4" height="2" fill="#B94C20" />
      <rect x="11" y="14" width="4" height="2" fill="#B94C20" />
    </svg>
  );
}

function PixelPowerMushroom() {
  return (
    <svg viewBox="0 0 14 14" shapeRendering="crispEdges" className="w-full h-full pixelated" aria-hidden="true">
      <rect x="3" y="1" width="8" height="2" fill="#141426" />
      <rect x="1" y="3" width="12" height="5" fill="#141426" />
      <rect x="3" y="2" width="8" height="2" fill="#E53935" />
      <rect x="2" y="3" width="10" height="4" fill="#E53935" />
      <rect x="3" y="3" width="2" height="2" fill="#FFF1C1" />
      <rect x="9" y="3" width="2" height="2" fill="#FFF1C1" />
      <rect x="6" y="4" width="2" height="2" fill="#FFD34E" />
      <rect x="3" y="8" width="8" height="5" fill="#141426" />
      <rect x="4" y="8" width="6" height="4" fill="#FFF1C1" />
      <rect x="5" y="9" width="1" height="2" fill="#141426" />
      <rect x="8" y="9" width="1" height="2" fill="#141426" />
    </svg>
  );
}

function PixelRunnerHero() {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className="w-full h-full pixelated" aria-hidden="true">
      {/* Cap (Red & Gold visor inspired by classic platformer hero + GençTEK blue overalls) */}
      <rect x="4" y="1" width="8" height="2" fill="#141426" />
      <rect x="3" y="2" width="10" height="2" fill="#E53935" />
      <rect x="9" y="3" width="5" height="1" fill="#FFD34E" />
      {/* Face */}
      <rect x="4" y="4" width="7" height="3" fill="#FFD8B0" />
      <rect x="8" y="5" width="1" height="1" fill="#141426" />
      <rect x="10" y="5" width="1" height="1" fill="#141426" />
      {/* Backpack */}
      <rect x="2" y="7" width="2" height="5" fill="#FFD34E" />
      {/* Shirt + Overalls */}
      <rect x="4" y="7" width="7" height="5" fill="#243F89" />
      <rect x="5" y="7" width="5" height="2" fill="#E53935" />
      <rect x="6" y="9" width="1" height="1" fill="#FFD34E" />
      <rect x="9" y="9" width="1" height="1" fill="#FFD34E" />
      <rect x="11" y="7" width="2" height="3" fill="#FFD8B0" />
      {/* Striding legs */}
      <rect x="3" y="12" width="3" height="3" fill="#243F89" />
      <rect x="9" y="12" width="3" height="2" fill="#243F89" />
      <rect x="2" y="15" width="4" height="1" fill="#7D2E0F" />
      <rect x="10" y="14" width="3" height="1" fill="#7D2E0F" />
    </svg>
  );
}

function PixelSpinStar() {
  return (
    <svg viewBox="0 0 14 14" shapeRendering="crispEdges" className="w-full h-full pixelated" aria-hidden="true">
      <rect x="6" y="1" width="2" height="2" fill="#FFD34E" />
      <rect x="5" y="3" width="4" height="2" fill="#FFD34E" />
      <rect x="1" y="5" width="12" height="3" fill="#FFD34E" />
      <rect x="3" y="8" width="8" height="2" fill="#FFD34E" />
      <rect x="2" y="10" width="3" height="3" fill="#FFD34E" />
      <rect x="9" y="10" width="3" height="3" fill="#FFD34E" />
      {/* Cute NES star eyes */}
      <rect x="5" y="5" width="1" height="3" fill="#141426" />
      <rect x="8" y="5" width="1" height="3" fill="#141426" />
      <rect x="6" y="2" width="1" height="2" fill="#FFF1C1" />
    </svg>
  );
}

function PixelSpinCoin() {
  return (
    <svg viewBox="0 0 12 14" shapeRendering="crispEdges" className="w-full h-full pixelated" aria-hidden="true">
      <rect x="3" y="1" width="6" height="12" fill="#141426" />
      <rect x="2" y="2" width="8" height="10" fill="#141426" />
      <rect x="3" y="2" width="6" height="10" fill="#FFD34E" />
      <rect x="4" y="3" width="2" height="8" fill="#FFF1C1" />
      <rect x="7" y="4" width="1" height="6" fill="#C99214" />
    </svg>
  );
}

export function PixelPipeSprout({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixelated ${className}`} aria-hidden="true">
      {/* Red spotted pixel plant head */}
      <rect x="3" y="1" width="10" height="7" fill="#141426" />
      <rect x="4" y="2" width="8" height="5" fill="#E53935" />
      {/* White pixel mouth & spots */}
      <rect x="6" y="1" width="4" height="3" fill="#FFF1C1" />
      <rect x="4" y="4" width="2" height="2" fill="#FFFFFF" />
      <rect x="10" y="4" width="2" height="2" fill="#FFFFFF" />
      {/* Green stem & leaves */}
      <rect x="7" y="8" width="2" height="8" fill="#43A047" />
      <rect x="3" y="10" width="4" height="3" fill="#74D378" />
      <rect x="9" y="10" width="4" height="3" fill="#74D378" />
    </svg>
  );
}

function renderSpriteArt(kind: SpriteKind, variant: 'overworld' | 'underground' = 'overworld') {
  switch (kind) {
    case 'hero':
      return <PixelRunnerHero />;
    case 'goomba':
      return <PixelMushroomWalker underground={variant === 'underground'} />;
    case 'koopa':
      return <PixelShellWalker underground={variant === 'underground'} />;
    case 'mushroom':
      return <PixelPowerMushroom />;
    case 'star':
      return <PixelSpinStar />;
    case 'coin':
      return <PixelSpinCoin />;
    case 'winged':
      return <PixelWingedShell />;
    case 'piranha':
      return <PixelPipeSprout className="w-full h-full" />;
  }
}

function ClickableSprite({ actor }: { actor: RoamingActor }) {
  const [popped, setPopped] = useState(false);
  const [popText, setPopText] = useState('+100');

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (popped) return;
    retroAudio.unlock();

    if (actor.kind === 'mushroom') {
      retroAudio.playSfx('powerup');
      setPopText('POWER UP!');
    } else if (actor.kind === 'coin' || actor.kind === 'star') {
      retroAudio.playSfx('coin');
      setPopText(actor.kind === 'star' ? 'STAR!' : '+10');
    } else if (actor.kind === 'hero') {
      retroAudio.playSfx('jump');
      setPopText('YAHOO!');
    } else {
      retroAudio.playSfx('stomp');
      setPopText('+100');
    }

    setPopped(true);
    window.setTimeout(() => {
      setPopped(false);
    }, actor.kind === 'hero' ? 650 : 2400);
  };

  const trackClass =
    actor.direction === 'rtl'
      ? 'roam-ltr-rtl-reverse'
      : actor.direction === 'patrol'
        ? 'roam-patrol'
        : 'roam-ltr';

  const bounceClass =
    actor.kind === 'coin' || actor.kind === 'star' || actor.kind === 'winged'
      ? 'sprite-float-bob'
      : actor.kind === 'hero'
        ? 'sprite-run-hop'
        : 'sprite-waddle';

  const labelMap: Record<SpriteKind, string> = {
    hero: 'Piksel geliştirici karakteri zıplat',
    goomba: 'Piksel mantar yaratığına dokun',
    koopa: 'Piksel kabuklu karaktere dokun',
    mushroom: 'Güç mantarını topla',
    coin: 'Piksel altını topla',
    star: 'Süper yıldızı topla',
    winged: 'Uçan piksel karaktere dokun',
    piranha: 'Piksel boru bitkisi',
  };

  return (
    <div
      className={`roam-lane-actor ${trackClass} ${actor.elevated ? 'bottom-7 sm:bottom-9' : 'bottom-0'}`}
      style={{
        animationDuration: `${actor.duration}s`,
        animationDelay: `${actor.delay}s`,
      }}
    >
      <button
        type="button"
        onClick={handleClick}
        aria-label={labelMap[actor.kind]}
        title={labelMap[actor.kind]}
        className={`pointer-events-auto relative block border-0 bg-transparent p-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FFD34E] ${
          actor.sizeClass ?? 'w-9 h-9 sm:w-11 sm:h-11'
        } ${popped && actor.kind !== 'hero' ? 'scale-y-50 opacity-0 transition-all duration-200' : ''}`}
      >
        <span className={`block w-full h-full ${bounceClass}`}>
          {renderSpriteArt(actor.kind, actor.variant)}
        </span>
      </button>

      {popped && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap font-hud text-[9px] text-[#FFD34E] drop-shadow-[1px_1px_0_#141426] animate-reward-pop"
        >
          {popText}
        </span>
      )}
    </div>
  );
}

export function RoamingParade({
  preset,
  className = '',
}: {
  preset: 'hero' | 'worldmap' | 'training' | 'underground' | 'castle' | 'campus' | 'footer';
  className?: string;
}) {
  const presets: Record<typeof preset, RoamingActor[]> = {
    hero: [
      { id: 'h-hero', kind: 'hero', duration: 15, delay: -2, direction: 'ltr', sizeClass: 'w-10 h-10 sm:w-12 sm:h-12' },
      { id: 'h-goomba', kind: 'goomba', duration: 19, delay: -6, direction: 'rtl', sizeClass: 'w-8 h-8 sm:w-10 sm:h-10' },
      { id: 'h-koopa', kind: 'koopa', duration: 23, delay: -13, direction: 'ltr', sizeClass: 'w-9 h-10 sm:w-11 sm:h-12' },
      { id: 'h-wing', kind: 'winged', duration: 17, delay: -4, direction: 'rtl', elevated: true, sizeClass: 'w-9 h-9 sm:w-11 sm:h-11' },
    ],
    worldmap: [
      { id: 'wm-hero', kind: 'hero', duration: 14, delay: -1, direction: 'ltr', sizeClass: 'w-9 h-9 sm:w-11 sm:h-11' },
      { id: 'wm-mush', kind: 'mushroom', duration: 18, delay: -7, direction: 'ltr', sizeClass: 'w-8 h-8 sm:w-9 sm:h-9' },
      { id: 'wm-goomba', kind: 'goomba', duration: 21, delay: -11, direction: 'rtl', sizeClass: 'w-8 h-8 sm:w-9 sm:h-9' },
    ],
    training: [
      { id: 'tr-koopa', kind: 'koopa', duration: 20, delay: -3, direction: 'ltr', sizeClass: 'w-9 h-10 sm:w-10 sm:h-11' },
      { id: 'tr-mush', kind: 'mushroom', duration: 16, delay: -9, direction: 'ltr', sizeClass: 'w-8 h-8 sm:w-9 sm:h-9' },
      { id: 'tr-coin', kind: 'coin', duration: 13, delay: -5, direction: 'rtl', elevated: true, sizeClass: 'w-6 h-7 sm:w-7 sm:h-8' },
      { id: 'tr-hero', kind: 'hero', duration: 17, delay: -12, direction: 'ltr', sizeClass: 'w-9 h-9 sm:w-11 sm:h-11' },
    ],
    underground: [
      { id: 'ug-goomba1', kind: 'goomba', variant: 'underground', duration: 18, delay: -2, direction: 'rtl', sizeClass: 'w-8 h-8 sm:w-10 sm:h-10' },
      { id: 'ug-koopa', kind: 'koopa', variant: 'underground', duration: 22, delay: -10, direction: 'ltr', sizeClass: 'w-9 h-10 sm:w-10 sm:h-12' },
      { id: 'ug-goomba2', kind: 'goomba', variant: 'underground', duration: 25, delay: -17, direction: 'rtl', sizeClass: 'w-8 h-8 sm:w-9 sm:h-9' },
      { id: 'ug-star', kind: 'star', duration: 15, delay: -6, direction: 'ltr', elevated: true, sizeClass: 'w-7 h-7 sm:w-8 sm:h-8' },
    ],
    castle: [
      { id: 'cs-hero', kind: 'hero', duration: 13, delay: -3, direction: 'ltr', sizeClass: 'w-10 h-10 sm:w-12 sm:h-12' },
      { id: 'cs-star', kind: 'star', duration: 16, delay: -8, direction: 'ltr', elevated: true, sizeClass: 'w-8 h-8 sm:w-9 sm:h-9' },
      { id: 'cs-wing', kind: 'winged', duration: 19, delay: -1, direction: 'rtl', elevated: true, sizeClass: 'w-9 h-9 sm:w-11 sm:h-11' },
      { id: 'cs-koopa', kind: 'koopa', duration: 24, delay: -14, direction: 'rtl', sizeClass: 'w-9 h-10 sm:w-10 sm:h-11' },
    ],
    campus: [
      { id: 'cp-hero', kind: 'hero', duration: 19, delay: -4, direction: 'ltr', sizeClass: 'w-9 h-9 sm:w-10 sm:h-10' },
      { id: 'cp-mush', kind: 'mushroom', duration: 22, delay: -11, direction: 'rtl', sizeClass: 'w-7 h-7 sm:w-8 sm:h-8' },
      { id: 'cp-goomba', kind: 'goomba', duration: 26, delay: -16, direction: 'ltr', sizeClass: 'w-8 h-8 sm:w-9 sm:h-9' },
    ],
    footer: [
      { id: 'ft-hero', kind: 'hero', duration: 16, delay: -2, direction: 'ltr', sizeClass: 'w-9 h-9 sm:w-10 sm:h-10' },
      { id: 'ft-koopa', kind: 'koopa', duration: 21, delay: -9, direction: 'rtl', sizeClass: 'w-8 h-9 sm:w-9 sm:h-10' },
      { id: 'ft-star', kind: 'star', duration: 14, delay: -5, direction: 'ltr', elevated: true, sizeClass: 'w-7 h-7' },
    ],
  };

  const actors = presets[preset];

  return (
    <div
      className={`pointer-events-none relative w-full h-14 sm:h-16 overflow-hidden select-none ${className}`}
      aria-label="Sayfa boyunca dolaşan 8-bit piksel karakterler"
    >
      {actors.map((actor) => (
        <ClickableSprite key={actor.id} actor={actor} />
      ))}
    </div>
  );
}
