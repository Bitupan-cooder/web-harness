'use client';

export function cubicBezier(p1x: number, p1y: number, p2x: number, p2y: number) {
  return (t: number): number => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    // Newton-Raphson for x(s) = t
    let s = t;
    for (let i = 0; i < 6; i++) {
      const x =
        3 * (1 - s) * (1 - s) * s * p1x +
        3 * (1 - s) * s * s * p2x +
        s * s * s -
        t;
      const dx =
        3 * (1 - s) * (1 - s) * p1x +
        6 * (1 - s) * s * (p2x - p1x) +
        3 * s * s * (1 - p2x);
      if (Math.abs(dx) < 1e-6) break;
      s -= x / dx;
      if (s < 0) s = 0;
      if (s > 1) s = 1;
    }
    return (
      3 * (1 - s) * (1 - s) * s * p1y +
      3 * (1 - s) * s * s * p2y +
      s * s * s
    );
  };
}

export const EASE_DEFAULT = 'cubic-bezier(0.25, 0.6, 0.3, 1)';
export const EASE_STRIP_FN = cubicBezier(0.3, 0, 0.2, 1);
export const EASE_MARQUEE_STRIP_FN = cubicBezier(0.3, 0, 0.3, 1);

export function fadeInEl(
  el: HTMLElement | null,
  duration: number,
  delay = 0,
  easing = EASE_DEFAULT
): Animation | null {
  if (!el) return null;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.style.opacity = '1';
    return null;
  }
  return el.animate([{ opacity: 0 }, { opacity: 1 }], {
    duration,
    delay,
    easing,
    fill: 'both',
  });
}

export function stripReveal(
  el: HTMLElement | null,
  duration: number,
  pitchPx: number,
  phasePx: number,
  easeFn: (t: number) => number = EASE_STRIP_FN
): () => void {
  if (!el) return () => {};
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || pitchPx <= 0) {
    el.style.opacity = '1';
    el.style.maskImage = '';
    el.style.webkitMaskImage = '';
    return () => {};
  }

  let rafId = 0;
  const start = performance.now();
  const P = Math.max(4, pitchPx);
  const posMod = ((phasePx % P) + P) % P;
  el.style.opacity = '1';

  const tick = (now: number) => {
    const raw = Math.min(1, (now - start) / duration);
    const f = easeFn(raw);
    const a = Math.max(0.6, f * P);
    const grad = `repeating-linear-gradient(180deg, #000 0px, #000 ${a.toFixed(2)}px, transparent ${a.toFixed(2)}px, transparent ${P.toFixed(2)}px)`;
    el.style.webkitMaskImage = grad;
    el.style.maskImage = grad;
    el.style.webkitMaskPosition = `0px ${posMod.toFixed(2)}px`;
    el.style.maskPosition = `0px ${posMod.toFixed(2)}px`;

    if (raw < 1) {
      rafId = requestAnimationFrame(tick);
    } else {
      el.style.webkitMaskImage = '';
      el.style.maskImage = '';
      el.style.webkitMaskPosition = '';
      el.style.maskPosition = '';
    }
  };

  rafId = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(rafId);
}

export function letterWipe(
  spans: HTMLElement[],
  startDelay: number,
  stepMs: number
): void {
  if (!spans.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (const s of spans) {
      s.style.opacity = '1';
      s.style.clipPath = 'inset(0 0 0 0)';
    }
    return;
  }

  spans.forEach((span, i) => {
    span.animate(
      [
        { clipPath: 'inset(0 0 100% 0)', opacity: 0.35 },
        { clipPath: 'inset(0 0 0% 0)', opacity: 1 },
      ],
      {
        duration: 110,
        delay: startDelay + i * stepMs,
        easing: 'cubic-bezier(0.3, 0.6, 0.4, 1)',
        fill: 'both',
      }
    );
  });
}

export function applyCellCrop(
  el: HTMLElement | null,
  sheetW: number,
  sheetH: number,
  cx: number,
  cy: number,
  cw: number,
  ch: number,
  fx: number,
  fy: number
): void {
  if (!el) return;
  const ew = el.clientWidth;
  const eh = el.clientHeight;
  if (ew <= 0 || eh <= 0) return;

  const s = Math.max(ew / cw, eh / ch);
  const bgW = sheetW * s;
  const bgH = sheetH * s;
  const posX = -(cx * s) - (cw * s - ew) * fx;
  const posY = -(cy * s) - (ch * s - eh) * fy;

  el.style.backgroundSize = `${bgW.toFixed(2)}px ${bgH.toFixed(2)}px`;
  el.style.backgroundPosition = `${posX.toFixed(2)}px ${posY.toFixed(2)}px`;
  el.style.backgroundRepeat = 'no-repeat';
}

export function getUnitPx(): number {
  if (typeof window === 'undefined') return 1;
  const vw = window.innerWidth;
  const svh = window.innerHeight;
  if (vw <= 820) {
    return vw / 390;
  }
  return Math.min(vw / 1440, svh / 956);
}
