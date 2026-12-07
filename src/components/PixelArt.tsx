import React from 'react';

interface SpriteProps {
  className?: string;
}

/**
 * Original 8-bit young game developer sprite with backpack (NOT Mario).
 */
export function DeveloperSprite({
  pose = 'idle',
  className = 'w-20 h-20',
}: {
  pose?: 'idle' | 'walk' | 'jump';
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`pixelated ${className}`}
      aria-hidden="true"
    >
      {/* Hair / Cap (Navy + Gold visor pixel) */}
      <rect x="4" y="1" width="8" height="2" fill="#141426" />
      <rect x="3" y="2" width="10" height="2" fill="#243F89" />
      <rect x="9" y="3" width="4" height="1" fill="#FFD34E" />

      {/* Face */}
      <rect x="4" y="4" width="7" height="3" fill="#FFD8B0" />
      <rect x="8" y="5" width="1" height="1" fill="#141426" />
      <rect x="10" y="5" width="1" height="1" fill="#141426" />

      {/* Backpack (Warm Brick) */}
      <rect x="2" y="7" width="3" height="5" fill="#B94C20" />
      <rect x="2" y="8" width="2" height="1" fill="#FFD34E" />

      {/* Hoodie / Jacket (Green + Cream stripe) */}
      <rect x="5" y="7" width="6" height="5" fill="#43A047" />
      <rect x="6" y="8" width="4" height="1" fill="#FFF1C1" />
      <rect x="11" y={pose === 'jump' ? 5 : 8} width="2" height="3" fill="#FFD8B0" />

      {/* Legs */}
      {pose === 'jump' ? (
        <>
          <rect x="4" y="12" width="3" height="2" fill="#243F89" />
          <rect x="9" y="11" width="3" height="2" fill="#243F89" />
          <rect x="3" y="14" width="3" height="1" fill="#141426" />
          <rect x="10" y="13" width="3" height="1" fill="#141426" />
        </>
      ) : pose === 'walk' ? (
        <>
          <rect x="4" y="12" width="3" height="3" fill="#243F89" />
          <rect x="9" y="12" width="3" height="2" fill="#243F89" />
          <rect x="3" y="15" width="4" height="1" fill="#141426" />
          <rect x="10" y="14" width="3" height="1" fill="#141426" />
        </>
      ) : (
        <>
          <rect x="5" y="12" width="2" height="3" fill="#243F89" />
          <rect x="9" y="12" width="2" height="3" fill="#243F89" />
          <rect x="4" y="15" width="3" height="1" fill="#141426" />
          <rect x="9" y="15" width="3" height="1" fill="#141426" />
        </>
      )}
    </svg>
  );
}

/**
 * Original 8-bit game cartridge illustrating progression:
 * stage 0: empty shell
 * stage 1: idea spark loaded
 * stage 2: design + code circuitry active
 * stage 3: complete gold-ready cartridge
 */
export function CartridgeIcon({
  stage = 0,
  className = 'w-12 h-12',
}: {
  stage: 0 | 1 | 2 | 3;
  className?: string;
}) {
  const shellFill = stage === 3 ? '#FFD34E' : '#DCE1EC';
  const shellShade = stage === 3 ? '#C99214' : '#96A0B8';
  return (
    <svg
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`pixelated ${className}`}
      aria-hidden="true"
    >
      {/* Outer Outline */}
      <rect x="2" y="1" width="12" height="14" fill="#141426" />
      <rect x="3" y="2" width="10" height="12" fill={shellFill} />
      {/* Grip ridges */}
      <rect x="3" y="2" width="2" height="3" fill={shellShade} />
      <rect x="11" y="2" width="2" height="3" fill={shellShade} />
      {/* Label area */}
      <rect x="4" y="5" width="8" height="6" fill="#141426" />
      <rect
        x="5"
        y="6"
        width="6"
        height="4"
        fill={stage === 0 ? '#2C2E45' : stage === 1 ? '#243F89' : stage === 2 ? '#1B5E20' : '#B94C20'}
      />

      {/* Stage 1+: Idea spark */}
      {stage >= 1 && <rect x="7" y="7" width="2" height="2" fill="#FFD34E" />}
      {/* Stage 2+: Code & Design circuit pixels */}
      {stage >= 2 && (
        <>
          <rect x="5" y="7" width="1" height="2" fill="#6488FF" />
          <rect x="10" y="7" width="1" height="2" fill="#74D378" />
        </>
      )}
      {/* Stage 3: Ready glow star */}
      {stage === 3 && (
        <>
          <rect x="6" y="6" width="4" height="1" fill="#FFF1C1" />
          <rect x="7" y="7" width="2" height="2" fill="#FFD34E" />
          <rect x="6" y="9" width="4" height="1" fill="#FFF1C1" />
        </>
      )}

      {/* Gold pins at bottom */}
      <rect x="4" y="12" width="8" height="2" fill="#141426" />
      <rect x="5" y="13" width="1" height="1" fill="#FFD34E" />
      <rect x="7" y="13" width="2" height="1" fill="#FFD34E" />
      <rect x="10" y="13" width="1" height="1" fill="#FFD34E" />
    </svg>
  );
}

export function PixelCloud({ className = 'w-24 h-12' }: SpriteProps) {
  return (
    <svg
      viewBox="0 0 24 12"
      shapeRendering="crispEdges"
      className={`pixelated ${className}`}
      aria-hidden="true"
    >
      <rect x="6" y="1" width="10" height="2" fill="#FFFFFF" />
      <rect x="3" y="3" width="16" height="3" fill="#FFFFFF" />
      <rect x="1" y="6" width="22" height="3" fill="#FFFFFF" />
      <rect x="2" y="9" width="20" height="2" fill="#DCE6FF" />
      <rect x="4" y="11" width="16" height="1" fill="#89A7FF" />
    </svg>
  );
}

export function PixelQuestionBlock({
  used = false,
  className = 'w-16 h-16',
}: {
  used?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`pixelated ${className}`}
      aria-hidden="true"
    >
      <rect x="0" y="0" width="16" height="16" fill="#141426" />
      <rect x="1" y="1" width="14" height="14" fill={used ? '#A46A46' : '#FFD34E'} />
      <rect x="1" y="1" width="14" height="1" fill={used ? '#C28A65' : '#FFF1C1'} />
      <rect x="1" y="1" width="1" height="14" fill={used ? '#C28A65' : '#FFF1C1'} />
      <rect x="14" y="1" width="1" height="14" fill={used ? '#6D3E22' : '#C99214'} />
      <rect x="1" y="14" width="14" height="1" fill={used ? '#6D3E22' : '#C99214'} />
      {/* Rivets */}
      <rect x="2" y="2" width="1" height="1" fill="#141426" />
      <rect x="13" y="2" width="1" height="1" fill="#141426" />
      <rect x="2" y="13" width="1" height="1" fill="#141426" />
      <rect x="13" y="13" width="1" height="1" fill="#141426" />
      {!used && (
        <>
          {/* Question Mark Shadow */}
          <rect x="6" y="4" width="5" height="2" fill="#7D2E0F" />
          <rect x="9" y="6" width="2" height="2" fill="#7D2E0F" />
          <rect x="7" y="8" width="3" height="2" fill="#7D2E0F" />
          <rect x="7" y="11" width="2" height="2" fill="#7D2E0F" />
          {/* Question Mark Face */}
          <rect x="5" y="3" width="5" height="2" fill="#FFFFFF" />
          <rect x="5" y="5" width="2" height="1" fill="#FFFFFF" />
          <rect x="8" y="5" width="2" height="2" fill="#FFFFFF" />
          <rect x="6" y="7" width="3" height="2" fill="#FFFFFF" />
          <rect x="6" y="10" width="2" height="2" fill="#FFFFFF" />
        </>
      )}
    </svg>
  );
}

export function PixelPipe({ className = 'w-20 h-24' }: SpriteProps) {
  return (
    <svg
      viewBox="0 0 24 28"
      shapeRendering="crispEdges"
      className={`pixelated ${className}`}
      aria-hidden="true"
    >
      {/* Top Rim */}
      <rect x="0" y="0" width="24" height="9" fill="#141426" />
      <rect x="1" y="1" width="22" height="7" fill="#43A047" />
      <rect x="2" y="1" width="4" height="7" fill="#74D378" />
      <rect x="18" y="1" width="4" height="7" fill="#256829" />
      {/* Body */}
      <rect x="2" y="9" width="20" height="19" fill="#141426" />
      <rect x="3" y="9" width="18" height="19" fill="#43A047" />
      <rect x="4" y="9" width="4" height="19" fill="#74D378" />
      <rect x="16" y="9" width="4" height="19" fill="#256829" />
    </svg>
  );
}

export function PixelCastle({ className = 'w-36 h-32' }: SpriteProps) {
  return (
    <svg
      viewBox="0 0 36 32"
      shapeRendering="crispEdges"
      className={`pixelated ${className}`}
      aria-hidden="true"
    >
      {/* Upper Tower */}
      <rect x="9" y="2" width="18" height="12" fill="#141426" />
      <rect x="10" y="3" width="3" height="3" fill="#B94C20" />
      <rect x="16" y="3" width="4" height="3" fill="#B94C20" />
      <rect x="23" y="3" width="3" height="3" fill="#B94C20" />
      <rect x="10" y="6" width="16" height="8" fill="#B94C20" />
      <rect x="12" y="8" width="4" height="4" fill="#141426" />
      <rect x="20" y="8" width="4" height="4" fill="#141426" />
      <rect x="13" y="9" width="2" height="2" fill="#FFD34E" />
      <rect x="21" y="9" width="2" height="2" fill="#FFD34E" />

      {/* Main Fortress */}
      <rect x="2" y="14" width="32" height="18" fill="#141426" />
      <rect x="3" y="15" width="4" height="3" fill="#B94C20" />
      <rect x="10" y="15" width="4" height="3" fill="#B94C20" />
      <rect x="16" y="15" width="4" height="3" fill="#B94C20" />
      <rect x="22" y="15" width="4" height="3" fill="#B94C20" />
      <rect x="29" y="15" width="4" height="3" fill="#B94C20" />
      <rect x="3" y="18" width="30" height="13" fill="#B94C20" />
      {/* Brick lines */}
      <rect x="3" y="21" width="30" height="1" fill="#7D2E0F" />
      <rect x="3" y="25" width="30" height="1" fill="#7D2E0F" />
      {/* Arch Gate */}
      <rect x="14" y="21" width="8" height="10" fill="#141426" />
      <rect x="15" y="20" width="6" height="2" fill="#141426" />
      <rect x="16" y="23" width="4" height="8" fill="#243F89" />
    </svg>
  );
}

export function PixelFlagpole({ className = 'w-14 h-36' }: SpriteProps) {
  return (
    <svg
      viewBox="0 0 18 40"
      shapeRendering="crispEdges"
      className={`pixelated ${className}`}
      aria-hidden="true"
    >
      {/* Top Finial */}
      <rect x="4" y="1" width="4" height="4" fill="#FFD34E" />
      <rect x="5" y="2" width="2" height="2" fill="#FFF1C1" />
      {/* Pole */}
      <rect x="5" y="5" width="2" height="31" fill="#FFF1C1" />
      <rect x="6" y="5" width="1" height="31" fill="#C99214" />
      {/* Pennant */}
      <g className="animate-flag-wave">
        <rect x="7" y="6" width="10" height="6" fill="#43A047" />
        <rect x="7" y="7" width="8" height="4" fill="#74D378" />
        <rect x="10" y="8" width="2" height="2" fill="#FFD34E" />
      </g>
      {/* Base */}
      <rect x="2" y="36" width="8" height="4" fill="#141426" />
      <rect x="3" y="37" width="6" height="2" fill="#B94C20" />
    </svg>
  );
}

/**
 * Original pixel art school computer lab & mentor consultation scene for MÜRACAATLAR.
 */
export function MentorLabScene({ className = 'w-full max-w-md h-auto' }: SpriteProps) {
  return (
    <svg
      viewBox="0 0 96 56"
      shapeRendering="crispEdges"
      className={`pixelated ${className}`}
      role="img"
      aria-label="Okul bilgisayar laboratuvarında GençTEK danışman öğretmeni ile görüşen öğrenci piksel sahnesi"
    >
      {/* Lab Wall */}
      <rect x="0" y="0" width="96" height="44" fill="#1E2B58" />
      <rect x="0" y="36" width="96" height="8" fill="#243F89" />
      {/* Window showing Konya sky */}
      <rect x="6" y="6" width="22" height="16" fill="#141426" />
      <rect x="8" y="8" width="18" height="12" fill="#6488FF" />
      <rect x="11" y="11" width="6" height="2" fill="#FFFFFF" />
      <rect x="16" y="8" width="2" height="12" fill="#141426" />
      {/* Board on Wall */}
      <rect x="36" y="6" width="52" height="18" fill="#141426" />
      <rect x="38" y="8" width="48" height="14" fill="#256829" />
      {/* Chalk lines on board */}
      <rect x="42" y="11" width="18" height="2" fill="#FFF1C1" />
      <rect x="42" y="15" width="32" height="2" fill="#FFD34E" />
      <rect x="42" y="19" width="22" height="1" fill="#FFF1C1" />

      {/* Floor */}
      <rect x="0" y="44" width="96" height="12" fill="#7D2E0F" />
      <rect x="0" y="44" width="96" height="2" fill="#141426" />

      {/* Teacher Desk */}
      <rect x="48" y="34" width="34" height="10" fill="#B94C20" />
      <rect x="48" y="34" width="34" height="2" fill="#DD6F3E" />
      <rect x="50" y="36" width="30" height="8" fill="#7D2E0F" />
      {/* Retro Computer on Desk */}
      <rect x="64" y="24" width="14" height="10" fill="#DCE1EC" />
      <rect x="66" y="26" width="10" height="6" fill="#141426" />
      <rect x="67" y="27" width="6" height="1" fill="#74D378" />
      <rect x="67" y="29" width="4" height="1" fill="#FFD34E" />

      {/* Mentor Teacher (Right behind desk) */}
      <rect x="52" y="18" width="8" height="3" fill="#141426" />
      <rect x="53" y="21" width="6" height="4" fill="#FFD8B0" />
      <rect x="54" y="22" width="1" height="1" fill="#141426" />
      <rect x="57" y="22" width="1" height="1" fill="#141426" />
      <rect x="51" y="25" width="10" height="9" fill="#FFF1C1" />
      <rect x="55" y="26" width="2" height="6" fill="#243F89" />

      {/* Speech Bubble between Student & Mentor */}
      <rect x="34" y="23" width="14" height="8" fill="#FFFFFF" />
      <rect x="36" y="25" width="10" height="1" fill="#141426" />
      <rect x="36" y="28" width="7" height="1" fill="#43A047" />
      <rect x="39" y="31" width="2" height="2" fill="#FFFFFF" />

      {/* Student with Backpack (Left) */}
      <rect x="18" y="24" width="8" height="2" fill="#243F89" />
      <rect x="23" y="25" width="4" height="1" fill="#FFD34E" />
      <rect x="19" y="26" width="6" height="4" fill="#FFD8B0" />
      <rect x="23" y="27" width="1" height="1" fill="#141426" />
      <rect x="16" y="30" width="3" height="6" fill="#B94C20" />
      <rect x="19" y="30" width="6" height="6" fill="#43A047" />
      <rect x="19" y="36" width="2" height="6" fill="#243F89" />
      <rect x="23" y="36" width="2" height="6" fill="#243F89" />
      <rect x="19" y="42" width="3" height="2" fill="#141426" />
      <rect x="23" y="42" width="3" height="2" fill="#141426" />
    </svg>
  );
}

export function PixelIcon({
  kind,
  className = 'w-5 h-5',
}: {
  kind: 'idea' | 'design' | 'code' | 'test' | 'coin' | 'heart' | 'soundOn' | 'soundOff' | 'crt' | 'play';
  className?: string;
}) {
  switch (kind) {
    case 'idea':
      return (
        <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={`pixelated ${className}`} aria-hidden="true">
          <rect x="4" y="1" width="4" height="1" fill="#FFD34E" />
          <rect x="3" y="2" width="6" height="4" fill="#FFD34E" />
          <rect x="4" y="3" width="2" height="2" fill="#FFF1C1" />
          <rect x="4" y="6" width="4" height="2" fill="#C99214" />
          <rect x="4" y="9" width="4" height="2" fill="#DCE1EC" />
        </svg>
      );
    case 'design':
      return (
        <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={`pixelated ${className}`} aria-hidden="true">
          <rect x="1" y="1" width="10" height="10" fill="#141426" />
          <rect x="2" y="2" width="4" height="4" fill="#6488FF" />
          <rect x="6" y="2" width="4" height="4" fill="#FFD34E" />
          <rect x="2" y="6" width="4" height="4" fill="#43A047" />
          <rect x="6" y="6" width="4" height="4" fill="#B94C20" />
        </svg>
      );
    case 'code':
      return (
        <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={`pixelated ${className}`} aria-hidden="true">
          <rect x="3" y="3" width="2" height="2" fill="#74D378" />
          <rect x="1" y="5" width="2" height="2" fill="#74D378" />
          <rect x="3" y="7" width="2" height="2" fill="#74D378" />
          <rect x="7" y="3" width="2" height="2" fill="#74D378" />
          <rect x="9" y="5" width="2" height="2" fill="#74D378" />
          <rect x="7" y="7" width="2" height="2" fill="#74D378" />
        </svg>
      );
    case 'test':
      return (
        <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={`pixelated ${className}`} aria-hidden="true">
          <rect x="2" y="6" width="2" height="2" fill="#74D378" />
          <rect x="4" y="8" width="2" height="2" fill="#74D378" />
          <rect x="6" y="6" width="2" height="2" fill="#74D378" />
          <rect x="8" y="4" width="2" height="2" fill="#74D378" />
          <rect x="9" y="2" width="2" height="2" fill="#74D378" />
        </svg>
      );
    case 'coin':
      return (
        <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={`pixelated ${className}`} aria-hidden="true">
          <rect x="3" y="1" width="6" height="10" fill="#141426" />
          <rect x="4" y="2" width="4" height="8" fill="#FFD34E" />
          <rect x="5" y="3" width="1" height="6" fill="#FFF1C1" />
        </svg>
      );
    case 'heart':
      return (
        <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={`pixelated ${className}`} aria-hidden="true">
          <rect x="2" y="2" width="3" height="2" fill="#E53935" />
          <rect x="7" y="2" width="3" height="2" fill="#E53935" />
          <rect x="1" y="4" width="10" height="3" fill="#E53935" />
          <rect x="2" y="7" width="8" height="2" fill="#E53935" />
          <rect x="4" y="9" width="4" height="2" fill="#E53935" />
          <rect x="3" y="3" width="1" height="1" fill="#FFF1C1" />
        </svg>
      );
    case 'soundOn':
      return (
        <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={`pixelated ${className}`} aria-hidden="true">
          <rect x="1" y="4" width="2" height="4" fill="currentColor" />
          <rect x="3" y="3" width="2" height="6" fill="currentColor" />
          <rect x="5" y="2" width="2" height="8" fill="currentColor" />
          <rect x="8" y="4" width="1" height="4" fill="currentColor" />
          <rect x="10" y="2" width="1" height="8" fill="currentColor" />
        </svg>
      );
    case 'soundOff':
      return (
        <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={`pixelated ${className}`} aria-hidden="true">
          <rect x="1" y="4" width="2" height="4" fill="currentColor" />
          <rect x="3" y="3" width="2" height="6" fill="currentColor" />
          <rect x="5" y="2" width="2" height="8" fill="currentColor" />
          <rect x="8" y="3" width="1" height="1" fill="#E53935" />
          <rect x="9" y="4" width="1" height="2" fill="#E53935" />
          <rect x="10" y="3" width="1" height="1" fill="#E53935" />
          <rect x="8" y="7" width="1" height="1" fill="#E53935" />
          <rect x="10" y="7" width="1" height="1" fill="#E53935" />
        </svg>
      );
    case 'crt':
      return (
        <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={`pixelated ${className}`} aria-hidden="true">
          <rect x="1" y="2" width="10" height="7" fill="currentColor" />
          <rect x="2" y="3" width="8" height="5" fill="#141426" />
          <rect x="3" y="4" width="6" height="1" fill="#6488FF" />
          <rect x="3" y="6" width="4" height="1" fill="#FFD34E" />
          <rect x="4" y="9" width="4" height="1" fill="currentColor" />
          <rect x="3" y="10" width="6" height="1" fill="currentColor" />
        </svg>
      );
    case 'play':
      return (
        <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={`pixelated ${className}`} aria-hidden="true">
          <rect x="3" y="2" width="2" height="8" fill="currentColor" />
          <rect x="5" y="3" width="2" height="6" fill="currentColor" />
          <rect x="7" y="4" width="2" height="4" fill="currentColor" />
          <rect x="9" y="5" width="1" height="2" fill="currentColor" />
        </svg>
      );
  }
}
