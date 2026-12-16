'use client';

import React from 'react';

type CutDef = { dir: 'v' | 'h'; pos: number };

const STENCIL_MAP: Record<string, CutDef> = {
  W: { dir: 'v', pos: 50 },
  O: { dir: 'v', pos: 50 },
  R: { dir: 'v', pos: 29 },
  K: { dir: 'v', pos: 27 },
  U: { dir: 'v', pos: 50 },
  T: { dir: 'h', pos: 21 },
  F: { dir: 'v', pos: 29 },
  E: { dir: 'v', pos: 29 },
  S: { dir: 'v', pos: 50 },
  H: { dir: 'v', pos: 29 },
  I: { dir: 'h', pos: 52 },
  Y: { dir: 'h', pos: 50 },
  N: { dir: 'v', pos: 29 },
  X: { dir: 'h', pos: 50 },
  C: { dir: 'v', pos: 52 },
  A: { dir: 'h', pos: 62 },
};

export function getStencilMaskStyle(ch: string): React.CSSProperties | undefined {
  const def = STENCIL_MAP[ch.toUpperCase()];
  if (!def) return undefined;
  const deg = def.dir === 'v' ? '90deg' : '180deg';
  const mask = `linear-gradient(${deg}, #000 0%, #000 calc(${def.pos}% - 0.034em), transparent calc(${def.pos}% - 0.034em), transparent calc(${def.pos}% + 0.034em), #000 calc(${def.pos}% + 0.034em), #000 100%)`;
  return {
    WebkitMaskImage: mask,
    maskImage: mask,
  };
}

interface StencilCharsProps {
  text: string;
  stencil?: boolean;
  wipeable?: boolean;
  className?: string;
}

export function StencilChars({
  text,
  stencil = false,
  wipeable = false,
  className = '',
}: StencilCharsProps) {
  return (
    <>
      {Array.from(text).map((ch, idx) => {
        if (ch === ' ') {
          return (
            <span
              key={`sp-${idx}`}
              className={`ovra-space ${wipeable ? 'ovra-wipe-char' : ''} ${className}`.trim()}
              aria-hidden="true"
            >
              {' '}
            </span>
          );
        }
        const maskStyle = stencil ? getStencilMaskStyle(ch) : undefined;
        return (
          <span
            key={`ch-${idx}`}
            className={`ovra-char ${wipeable ? 'ovra-wipe-char' : ''} ${className}`.trim()}
            style={maskStyle}
          >
            {ch}
          </span>
        );
      })}
    </>
  );
}
