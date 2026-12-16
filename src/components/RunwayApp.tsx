'use client';

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import {
  BUNDLE_INFO,
  LOOKS,
  PRODUCTS,
  type Look,
  type Product,
} from '@/data/catalog';
import { useStylingBag } from '@/hooks/useStylingBag';
import { SiteHeader } from '@/components/SiteHeader';
import { StylingBagDialog } from '@/components/StylingBagDialog';

const LOOK_COUNT = LOOKS.length;
const STEP_RAD = (Math.PI * 2) / LOOK_COUNT;
const AUTOPLAY_MS = 5000;
const SPRING_K = 95;
const SUB_STEPS = 3;
const emptySubscribe = () => () => {};

function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

function shortestDelta(from: number, to: number): number {
  let d = (to - from) % LOOK_COUNT;
  if (d > LOOK_COUNT / 2) d -= LOOK_COUNT;
  if (d < -LOOK_COUNT / 2) d += LOOK_COUNT;
  return d;
}

export function RunwayApp() {
  const bag = useStylingBag();

  const [activeIndex, setActiveIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [engaged, setEngaged] = useState(false);
  const [panelHovered, setPanelHovered] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [hotPin, setHotPin] = useState<number | null>(null);
  const [openPickerRow, setOpenPickerRow] = useState<number | null>(null);
  const [pickedSizes, setPickedSizes] = useState<Record<string, string>>({});
  const [rowStatus, setRowStatus] = useState<
    Record<string, 'idle' | 'loading' | 'added'>
  >({});
  const [bundleMsg, setBundleMsg] = useState<string>('');
  const [isMobile, setIsMobile] = useState(false);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [reducedMotion, setReducedMotion] = useState(false);

  // Refs for DOM & GSAP physics
  const viewportRef = useRef<HTMLDivElement>(null);
  const actorsWrapRef = useRef<HTMLDivElement>(null);
  const actorRefs = useRef<Array<HTMLDivElement | null>>([]);
  const sweepRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const tickBarRef = useRef<HTMLSpanElement>(null);
  const curtainRefs = useRef<Array<HTMLDivElement | null>>([]);
  const rowRefs = useRef<Array<HTMLLIElement | null>>([]);
  const lbFrameRef = useRef<HTMLDivElement>(null);

  // 12-body spring physics state (6 positions + 6 velocities)
  const physicsRef = useRef({
    target: 0,
    pos: new Array<number>(LOOK_COUNT).fill(-1.15),
    vel: new Array<number>(LOOK_COUNT).fill(0),
    isDragging: false,
    dragStartX: 0,
    dragStartTarget: 0,
    dragMoved: false,
    rx: 260,
    rz: 170,
    mobile: false,
  });

  // Cursor state
  const cursorStateRef = useRef({
    x: -120,
    y: -120,
    tx: -120,
    ty: -120,
    on: false,
    view: false,
    link: false,
    dragging: false,
    label: 'Drag',
  });

  const wheelCooldownRef = useRef<number>(0);

  const activeLook: Look = LOOKS[activeIndex];

  // Hydrate media queries & reduced motion
  useEffect(() => {
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateReduced = () => {
      const rm = mqReduced.matches;
      setReducedMotion(rm);
      if (rm) {
        setPlaying(false);
        physicsRef.current.pos.fill(activeIndex);
        physicsRef.current.vel.fill(0);
      }
    };
    updateReduced();
    mqReduced.addEventListener('change', updateReduced);

    const checkMobile = () => {
      const m = window.innerWidth <= 749;
      setIsMobile(m);
      physicsRef.current.mobile = m;
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => {
      mqReduced.removeEventListener('change', updateReduced);
      window.removeEventListener('resize', checkMobile);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ResizeObserver for stage dimensions
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        physicsRef.current.rx = Math.max(150, Math.min(340, w * 0.34));
        physicsRef.current.rz = Math.max(100, Math.min(220, w * 0.22));
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Offscreen 48px canvas feet-detection probe for --rw-foot
  useEffect(() => {
    const actorsEl = actorsWrapRef.current;
    if (!actorsEl) return;
    let cancelled = false;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = activeLook.modelImage;
    img.onload = () => {
      if (cancelled) return;
      try {
        const w = 48;
        const h = Math.max(48, Math.round((img.naturalHeight / img.naturalWidth) * w) || 80);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, w, h);
        const data = ctx.getImageData(0, 0, w, h).data;
        let footRow = Math.round(h * 0.88);
        for (let y = h - 1; y >= Math.floor(h * 0.5); y--) {
          let rowHasPixel = false;
          for (let x = 0; x < w; x++) {
            const alpha = data[(y * w + x) * 4 + 3];
            if (alpha > 20) {
              rowHasPixel = true;
              break;
            }
          }
          if (rowHasPixel) {
            footRow = y;
            break;
          }
        }
        const pct = Math.min(96, Math.max(76, Math.round((footRow / h) * 100)));
        actorsEl.style.setProperty('--rw-foot', `${pct}%`);
      } catch {
        actorsEl.style.setProperty('--rw-foot', '88%');
      }
    };

    return () => {
      cancelled = true;
    };
  }, [activeLook.modelImage]);

  // Trigger light sweep + panel curtain reveal on look change
  useEffect(() => {
    if (reducedMotion) return;

    if (sweepRef.current) {
      gsap.fromTo(
        sweepRef.current,
        { xPercent: -100, opacity: 0.65 },
        {
          xPercent: 100,
          opacity: 0,
          duration: 0.68,
          ease: 'power2.out',
        }
      );
    }

    const curtains = curtainRefs.current.filter(Boolean);
    if (curtains.length > 0) {
      gsap.fromTo(
        curtains,
        { scaleY: 1 },
        {
          scaleY: 0,
          duration: 0.45,
          stagger: 0.06,
          ease: 'power3.out',
        }
      );
    }
  }, [activeIndex, reducedMotion]);

  // 12-body GSAP ticker spring physics + custom cursor lerp
  useEffect(() => {
    const tick = (_time: number, deltaMs: number) => {
      const dt = Math.min(0.05, deltaMs / 1000);
      const phys = physicsRef.current;

      if (reducedMotion) {
        for (let i = 0; i < LOOK_COUNT; i++) {
          phys.pos[i] = phys.target;
          phys.vel[i] = 0;
        }
      } else {
        const subDt = dt / SUB_STEPS;
        for (let s = 0; s < SUB_STEPS; s++) {
          for (let i = 0; i < LOOK_COUNT; i++) {
            // Staggered follow lag on mobile classic line; unified spring on desktop ring
            const stiffness = phys.mobile ? SPRING_K * (1 - i * 0.06) : SPRING_K;
            const damping = 2 * Math.sqrt(stiffness);
            const target = phys.target;
            const force = -stiffness * (phys.pos[i] - target) - damping * phys.vel[i];
            phys.vel[i] += force * subDt;
            phys.pos[i] += phys.vel[i] * subDt;
          }
        }
      }

      // Render each actor
      for (let i = 0; i < LOOK_COUNT; i++) {
        const el = actorRefs.current[i];
        if (!el) continue;

        const delta = shortestDelta(phys.pos[i], i);

        if (phys.mobile) {
          // Classic diagonal line on mobile
          const x = delta * 170;
          const y = Math.abs(delta) * -18;
          const absD = Math.abs(delta);
          const scale = Math.max(0.72, 1 - absD * 0.14);
          const opacity = absD > 2.2 ? 0 : Math.max(0.25, 1 - absD * 0.35);
          const zIndex = Math.round(100 - absD * 20);
          el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
          el.style.opacity = opacity.toFixed(3);
          el.style.filter = 'none';
          el.style.zIndex = String(zIndex);
        } else {
          // 3D ring on desktop
          const theta = delta * STEP_RAD;
          const x = Math.sin(theta) * phys.rx;
          const z = Math.cos(theta) * phys.rz;
          const depthNorm = (z + phys.rz) / (2 * phys.rz); // 0 (back) .. 1 (front)
          const scale = 0.62 + depthNorm * 0.38;
          const opacity = 0.28 + depthNorm * 0.72;
          const blur = depthNorm < 0.78 ? (0.78 - depthNorm) * 4.5 : 0;
          const zIndex = Math.round(depthNorm * 100);

          el.style.transform = `translate3d(${x.toFixed(1)}px, 0px, ${z.toFixed(1)}px) scale(${scale.toFixed(3)})`;
          el.style.opacity = opacity.toFixed(3);
          el.style.filter = !reducedMotion && blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : 'none';
          el.style.zIndex = String(zIndex);
        }
      }

      // Custom cursor lerp (0.18)
      const c = cursorStateRef.current;
      const cursorEl = cursorRef.current;
      if (cursorEl && !reducedMotion) {
        c.x += (c.tx - c.x) * 0.18;
        c.y += (c.ty - c.y) * 0.18;
        const scale = c.dragging ? 0.88 : c.view ? 1.06 : 1;
        cursorEl.style.transform = `translate3d(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px, 0) scale(${scale})`;
      }
    };

    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
    };
  }, [reducedMotion]);

  // Navigate to a specific look index
  const goToLook = useCallback((nextIndex: number, userTriggered = true) => {
    const normalized = mod(nextIndex, LOOK_COUNT);
    const currentTarget = physicsRef.current.target;
    const stepDelta = shortestDelta(mod(Math.round(currentTarget), LOOK_COUNT), normalized);
    physicsRef.current.target = Math.round(currentTarget) + stepDelta;
    setActiveIndex(normalized);
    setOpenPickerRow(null);
    setHotPin(null);
    setBundleMsg('');
    if (userTriggered) {
      setEngaged(true);
      setPlaying(false);
    }
  }, []);

  // Autoplay 5000ms timer + progress bar
  useEffect(() => {
    const bar = tickBarRef.current;
    if (bar) {
      gsap.killTweensOf(bar);
      gsap.set(bar, { scaleX: 0 });
    }

    const shouldPlay =
      playing &&
      !engaged &&
      !panelHovered &&
      !lightboxOpen &&
      openPickerRow === null &&
      !reducedMotion;

    if (!shouldPlay) return;

    if (bar) {
      gsap.fromTo(
        bar,
        { scaleX: 0 },
        { scaleX: 1, duration: AUTOPLAY_MS / 1000, ease: 'none' }
      );
    }

    const id = window.setTimeout(() => {
      goToLook(activeIndex + 1, false);
    }, AUTOPLAY_MS);

    return () => {
      window.clearTimeout(id);
      if (bar) gsap.killTweensOf(bar);
    };
  }, [
    activeIndex,
    playing,
    engaged,
    panelHovered,
    lightboxOpen,
    openPickerRow,
    reducedMotion,
    goToLook,
  ]);

  // Keyboard navigation (ArrowLeft / ArrowRight / Escape)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxOpen) {
          setLightboxOpen(false);
          return;
        }
        if (openPickerRow !== null) {
          setOpenPickerRow(null);
          return;
        }
      }
      if (bagOpen || lightboxOpen) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToLook(activeIndex + 1, true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToLook(activeIndex - 1, true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, bagOpen, lightboxOpen, openPickerRow, goToLook]);

  // Lightbox FLIP open animation
  const openLightbox = useCallback(() => {
    setLightboxOpen(true);
    setEngaged(true);
    setPlaying(false);

    if (reducedMotion) return;
    requestAnimationFrame(() => {
      const frame = lbFrameRef.current;
      const activeActor = actorRefs.current[activeIndex];
      if (!frame || !activeActor) return;
      const fromRect = activeActor.getBoundingClientRect();
      const toRect = frame.getBoundingClientRect();
      if (toRect.width === 0 || toRect.height === 0) return;

      const dx =
        fromRect.left + fromRect.width / 2 - (toRect.left + toRect.width / 2);
      const dy =
        fromRect.top + fromRect.height / 2 - (toRect.top + toRect.height / 2);
      const scale = Math.max(0.35, fromRect.width / toRect.width);

      gsap.fromTo(
        frame,
        { x: dx, y: dy, scale, opacity: 0.7 },
        {
          x: 0,
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.42,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    });
  }, [activeIndex, reducedMotion]);

  // Hot-link pin <-> panel row
  const hot = useCallback((pieceIdx: number, scroll = true) => {
    setHotPin(pieceIdx);
    if (scroll) {
      const row = rowRefs.current[pieceIdx];
      if (row) {
        row.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  }, []);

  // Pointer drag / swipe handlers on stage viewport
  const syncCursorClass = () => {
    const el = cursorRef.current;
    if (!el) return;
    const c = cursorStateRef.current;
    el.classList.toggle('is-on', c.on);
    el.classList.toggle('is-view', c.view);
    el.classList.toggle('is-link', c.link);
    el.classList.toggle('is-dragging', c.dragging);
    const labelSpan = el.querySelector('span');
    if (labelSpan) {
      labelSpan.textContent = c.view ? 'View' : 'Drag';
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    physicsRef.current.isDragging = true;
    physicsRef.current.dragStartX = e.clientX;
    physicsRef.current.dragStartTarget = physicsRef.current.target;
    physicsRef.current.dragMoved = false;
    cursorStateRef.current.dragging = true;
    syncCursorClass();
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const c = cursorStateRef.current;
    c.tx = e.clientX;
    c.ty = e.clientY;
    c.on = true;
    const targetEl = e.target as HTMLElement;
    c.link = Boolean(targetEl.closest('button, a'));
    c.view = !c.link && Boolean(targetEl.closest('[data-active="true"]'));
    syncCursorClass();

    const phys = physicsRef.current;
    if (!phys.isDragging) return;
    const dx = e.clientX - phys.dragStartX;
    if (Math.abs(dx) > 6) {
      phys.dragMoved = true;
    }
    const sensitivity = phys.mobile ? 180 : 240;
    phys.target = phys.dragStartTarget - dx / sensitivity;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const phys = physicsRef.current;
    if (!phys.isDragging) return;
    phys.isDragging = false;
    cursorStateRef.current.dragging = false;
    syncCursorClass();
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (!phys.dragMoved) {
      const clickedActive = Boolean(
        (e.target as HTMLElement).closest('[data-active="true"]')
      );
      if (clickedActive) {
        openLightbox();
      }
      return;
    }

    const snapped = Math.round(phys.target);
    phys.target = snapped;
    const nextIdx = mod(snapped, LOOK_COUNT);
    setActiveIndex(nextIdx);
    setEngaged(true);
    setPlaying(false);
    setOpenPickerRow(null);
    setHotPin(null);
    setBundleMsg('');
  };

  const handleWheel = (e: React.WheelEvent<HTMLElement>) => {
    if (Math.abs(e.deltaX) <= 45) return;
    const now = performance.now();
    if (now - wheelCooldownRef.current < 420) return;
    wheelCooldownRef.current = now;
    goToLook(activeIndex + (e.deltaX > 0 ? 1 : -1), true);
  };

  // Size selection & bag actions
  const pieceKey = (lookKey: string, idx: number) => `${lookKey}:${idx}`;

  const handleSelectSize = (idx: number, size: string) => {
    const k = pieceKey(activeLook.key, idx);
    setPickedSizes((prev) => ({ ...prev, [k]: size }));
    setBundleMsg('');
  };

  const handleConfirmPiece = (idx: number, product: Product) => {
    const k = pieceKey(activeLook.key, idx);
    const size = pickedSizes[k];
    if (!size) return;

    setEngaged(true);
    setPlaying(false);
    setRowStatus((prev) => ({ ...prev, [k]: 'loading' }));

    window.setTimeout(() => {
      bag.add(product.id, size);
      setRowStatus((prev) => ({ ...prev, [k]: 'added' }));
      setOpenPickerRow(null);
    }, 260);
  };

  const fullLookComplete = useMemo(() => {
    return activeLook.pieces.every((_, idx) => {
      const k = pieceKey(activeLook.key, idx);
      return rowStatus[k] === 'added';
    });
  }, [activeLook, rowStatus]);

  const handleAddFullLook = () => {
    setEngaged(true);
    setPlaying(false);

    const missingTitles: string[] = [];
    let firstMissingIdx: number | null = null;
    const readyEntries: Array<{ productId: string; size: string; key: string }> = [];

    activeLook.pieces.forEach((piece, idx) => {
      const product = PRODUCTS[piece.productId];
      if (!product) return;
      const k = pieceKey(activeLook.key, idx);
      const chosen = pickedSizes[k];
      if (!chosen) {
        missingTitles.push(product.title);
        if (firstMissingIdx === null) firstMissingIdx = idx;
      } else {
        readyEntries.push({ productId: product.id, size: chosen, key: k });
      }
    });

    if (missingTitles.length > 0) {
      setBundleMsg(`Pick a size for: ${missingTitles.join(', ')}`);
      if (firstMissingIdx !== null) {
        setOpenPickerRow(firstMissingIdx);
      }
      return;
    }

    setBundleMsg('');
    bag.addMany(
      readyEntries.map((e) => ({ productId: e.productId, size: e.size })),
      `Added ${activeLook.name} (3 pieces) to styling bag`
    );
    setRowStatus((prev) => {
      const next = { ...prev };
      for (const e of readyEntries) {
        next[e.key] = 'added';
      }
      return next;
    });
  };

  const activePickerProduct: Product | null =
    openPickerRow !== null
      ? PRODUCTS[activeLook.pieces[openPickerRow]?.productId ?? ''] ?? null
      : null;

  return (
    <div id="top">
      <SiteHeader bagCount={bag.totalCount} onOpenBag={() => setBagOpen(true)} />

      <main id="runway" className="rw" onWheel={handleWheel}>
        <div className="rw__grid">
          {/* Left Runway Stage */}
          <section className="rw__stage" aria-label="Runway lookbook stage">
            <div className="rw__stage-top">
              <h1 className="rw__look-heading">
                <span className="rw__look-num">{activeLook.number}</span>
                <span className="rw__look-name">{activeLook.name}</span>
              </h1>
              <button
                type="button"
                className="rw__view-btn"
                onClick={openLightbox}
              >
                View look
              </button>
            </div>

            <div
              ref={viewportRef}
              className={`rw__viewport${!reducedMotion ? ' has-custom-cursor' : ''}`}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onPointerLeave={() => {
                cursorStateRef.current.on = false;
                syncCursorClass();
              }}
            >
              <div ref={actorsWrapRef} className="rw__actors">
                <div className="rw__heroes">
                  {LOOKS.map((look, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <div
                        key={look.key}
                        ref={(el) => {
                          actorRefs.current[idx] = el;
                        }}
                        className="rw__actor"
                        data-active={isActive ? 'true' : 'false'}
                        aria-hidden={!isActive}
                      >
                        <div className="rw__model-wrap">
                          <img
                            src={look.modelImage}
                            alt={`Look ${look.title}`}
                            className="rw__model"
                            width={640}
                            height={1067}
                            loading={idx === 0 ? 'eager' : 'lazy'}
                          />
                          <div className="rw__shadow" aria-hidden="true" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div ref={sweepRef} className="rw__sweep" aria-hidden="true" />
            </div>

            {/* Mobile Walk Progress Line */}
            <div className="rw__walk" aria-hidden="true">
              <div
                className="rw__walk-bar"
                style={{
                  transform: `scaleX(${(activeIndex + 1) / LOOK_COUNT})`,
                }}
              />
            </div>

            {/* Stage Controls */}
            <div className="rw__controls">
              <div className="rw__nav-group">
                <button
                  type="button"
                  className="rw__ctrl-btn"
                  aria-label="Previous look"
                  onClick={() => goToLook(activeIndex - 1, true)}
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 14 14"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden="true"
                  >
                    <path d="M9 2.5L4.5 7 9 11.5" />
                  </svg>
                </button>
              </div>

              <div className="rw__ticks" role="tablist" aria-label="Runway looks">
                {LOOKS.map((look, idx) => {
                  const selected = idx === activeIndex;
                  return (
                    <button
                      key={look.key}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      className="rw__tick"
                      onClick={() => goToLook(idx, true)}
                    >
                      <span className="rw__tick-num">{look.number}</span>
                      <span className="rw__tick-label">{look.name}</span>
                      {selected && (
                        <span
                          ref={tickBarRef}
                          className="rw__tick-bar"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="rw__nav-group">
                <button
                  type="button"
                  className="rw__ctrl-btn"
                  aria-label={playing && !engaged ? 'Pause runway' : 'Play runway'}
                  onClick={() => {
                    if (engaged) {
                      setEngaged(false);
                      setPlaying(true);
                    } else {
                      setPlaying((p) => !p);
                    }
                  }}
                >
                  {playing && !engaged ? (
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 12 12"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <rect x="2" y="2" width="3" height="8" />
                      <rect x="7" y="2" width="3" height="8" />
                    </svg>
                  ) : (
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 12 12"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M3 2l7 4-7 4V2z" />
                    </svg>
                  )}
                </button>
                <button
                  type="button"
                  className="rw__ctrl-btn"
                  aria-label="Next look"
                  onClick={() => goToLook(activeIndex + 1, true)}
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 14 14"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden="true"
                  >
                    <path d="M5 2.5L9.5 7 5 11.5" />
                  </svg>
                </button>
              </div>
            </div>
          </section>

          {/* Right "In this look" Shopping Rail */}
          <aside
            className="rw__panel"
            aria-label="In this look"
            onMouseEnter={() => setPanelHovered(true)}
            onMouseLeave={() => setPanelHovered(false)}
          >
            <div>
              <div className="rw__panel-head">
                <h2 className="rw__panel-title">In this look</h2>
                <span className="rw__panel-count">3 pieces</span>
              </div>

              <ul className="rw__rows" style={{ marginTop: 16 }}>
                {activeLook.pieces.map((piece, idx) => {
                  const product = PRODUCTS[piece.productId];
                  if (!product) return null;
                  const k = pieceKey(activeLook.key, idx);
                  const chosenSize = pickedSizes[k];
                  const state = rowStatus[k] ?? 'idle';
                  const isPickerOpen = openPickerRow === idx && !isMobile;

                  return (
                    <li
                      key={`${activeLook.key}-${piece.productId}-${idx}`}
                      ref={(el) => {
                        rowRefs.current[idx] = el;
                      }}
                      className={`rw__row${hotPin === idx ? ' is-hot' : ''}`}
                      onMouseEnter={() => setHotPin(idx)}
                      onMouseLeave={() => setHotPin(null)}
                    >
                      <div className="rw__row-main">
                        <a
                          href={product.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rw__thumb-wrap"
                        >
                          <img
                            src={product.image}
                            alt={product.title}
                            className="rw__thumb"
                            width={144}
                            height={180}
                          />
                          <div
                            ref={(el) => {
                              curtainRefs.current[idx] = el;
                            }}
                            className="rw__curtain"
                            aria-hidden="true"
                          />
                          <span className="rw__badge">{idx + 1}</span>
                          {piece.tag && (
                            <span className="rw__tag">{piece.tag}</span>
                          )}
                        </a>

                        <div className="rw__row-info">
                          <span className="rw__vendor">{product.vendor}</span>
                          <a
                            href={product.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rw__title"
                          >
                            {product.title}
                          </a>
                          <div className="rw__price-line">
                            <span>{product.priceFormatted}</span>
                            {chosenSize && (
                              <span className="rw__picked-size">
                                Size {chosenSize}
                              </span>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          className="rw__add-btn"
                          data-state={state}
                          aria-label={`Select size for ${product.title}`}
                          aria-expanded={openPickerRow === idx}
                          onClick={() => {
                            setEngaged(true);
                            setPlaying(false);
                            setOpenPickerRow((prev) => (prev === idx ? null : idx));
                          }}
                        >
                          {state === 'loading' ? (
                            <span className="rw__spinner" aria-hidden="true" />
                          ) : state === 'added' ? (
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 14 14"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              aria-hidden="true"
                            >
                              <path d="M2.5 7.5l3 3 6-6.5" />
                            </svg>
                          ) : (
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 14 14"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.6"
                              aria-hidden="true"
                            >
                              <path d="M7 2.5v9M2.5 7h9" />
                            </svg>
                          )}
                        </button>
                      </div>

                      {isPickerOpen && (
                        <div className="rw__picker" role="region" aria-label={`Size picker for ${product.title}`}>
                          <div className="rw__picker-head">
                            <span>Select size</span>
                            <button
                              type="button"
                              className="rw__picker-close"
                              onClick={() => setOpenPickerRow(null)}
                            >
                              Close
                            </button>
                          </div>
                          <div className="rw__sizes">
                            {product.sizes.map((size) => (
                              <label key={size} className="rw__size-pill">
                                <input
                                  type="radio"
                                  name={`size-${k}`}
                                  value={size}
                                  checked={chosenSize === size}
                                  onChange={() => handleSelectSize(idx, size)}
                                />
                                <span>{size}</span>
                              </label>
                            ))}
                          </div>
                          <button
                            type="button"
                            className="rw__confirm-btn"
                            disabled={!chosenSize}
                            onClick={() => handleConfirmPiece(idx, product)}
                          >
                            {chosenSize
                              ? `Add ${product.title} (${chosenSize})`
                              : 'Choose a size'}
                          </button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Bundle Footer */}
            <div className="rw__bundle">
              <div className="rw__bundle-meta">
                <span className="rw__bundle-note">
                  {BUNDLE_INFO.savingsNote}
                </span>
                <span className="rw__bundle-prices">
                  <s>{BUNDLE_INFO.compareAtFormatted}</s>
                  <strong>{BUNDLE_INFO.priceFormatted}</strong>
                </span>
              </div>

              {bundleMsg && (
                <p className="rw__bundle-msg" role="alert">
                  {bundleMsg}
                </p>
              )}

              <button
                type="button"
                className="rw__bundle-cta"
                data-complete={fullLookComplete ? 'true' : 'false'}
                onClick={handleAddFullLook}
              >
                {fullLookComplete
                  ? 'Full look in your bag'
                  : 'Add full look to bag'}
              </button>
            </div>
          </aside>
        </div>
      </main>

      {/* Custom Drag/View Cursor */}
      <div ref={cursorRef} className="rw__cursor" aria-hidden="true">
        <span>Drag</span>
      </div>

      {/* "View look" Lightbox with Numbered Pins */}
      {lightboxOpen && (
        <div
          className="rw__lb"
          role="dialog"
          aria-modal="true"
          aria-label={`Look ${activeLook.title}`}
        >
          <div className="rw__lb-top">
            <div>
              <span className="rw__lb-kicker">Look {activeLook.number}</span>
              <h2 className="rw__lb-name">{activeLook.name}</h2>
            </div>
            <button
              type="button"
              className="rw__lb-close"
              aria-label="Close look view"
              onClick={() => setLightboxOpen(false)}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <path d="M3 3l10 10M13 3L3 13" />
              </svg>
            </button>
          </div>

          <div className="rw__lb-stage">
            <div ref={lbFrameRef} className="rw__lb-frame">
              <img
                src={activeLook.fullImage}
                alt={`Full look ${activeLook.title}`}
                className="rw__lb-img"
              />
              {activeLook.pieces.map((piece, idx) => {
                const product = PRODUCTS[piece.productId];
                if (!product) return null;
                return (
                  <button
                    key={`pin-${activeLook.key}-${idx}`}
                    type="button"
                    className={`rw__pin${hotPin === idx ? ' is-hot' : ''}`}
                    style={{
                      left: `${piece.pin.x}%`,
                      top: `${piece.pin.y}%`,
                    }}
                    aria-label={`${idx + 1}. ${product.title} — ${product.priceFormatted}`}
                    onMouseEnter={() => hot(idx, false)}
                    onClick={() => {
                      hot(idx, true);
                      setOpenPickerRow(idx);
                      setLightboxOpen(false);
                    }}
                  >
                    {idx + 1}
                    <span className="rw__pin-tip">
                      {product.title} · {product.priceFormatted}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="rw__lb-hint">
            Select any numbered pin to inspect or pick a size
          </p>
        </div>
      )}

      {/* Mobile Bottom-Sheet Size Picker Portal */}
      {mounted &&
        isMobile &&
        openPickerRow !== null &&
        activePickerProduct &&
        createPortal(
          <div
            className="rw-sheet-host"
            role="dialog"
            aria-modal="true"
            aria-label={`Select size for ${activePickerProduct.title}`}
          >
            <div
              className="rw-sheet-scrim"
              onClick={() => setOpenPickerRow(null)}
            />
            <div className="rw-sheet">
              <div className="rw-sheet__head">
                <h3 className="rw-sheet__title">
                  {activePickerProduct.title} ·{' '}
                  {activePickerProduct.priceFormatted}
                </h3>
                <button
                  type="button"
                  className="rw__picker-close"
                  onClick={() => setOpenPickerRow(null)}
                >
                  Close
                </button>
              </div>
              <div className="rw__sizes">
                {activePickerProduct.sizes.map((size) => {
                  const k = pieceKey(activeLook.key, openPickerRow);
                  return (
                    <label key={size} className="rw__size-pill">
                      <input
                        type="radio"
                        name={`sheet-size-${k}`}
                        value={size}
                        checked={pickedSizes[k] === size}
                        onChange={() => handleSelectSize(openPickerRow, size)}
                      />
                      <span>{size}</span>
                    </label>
                  );
                })}
              </div>
              <button
                type="button"
                className="rw__confirm-btn"
                disabled={!pickedSizes[pieceKey(activeLook.key, openPickerRow)]}
                onClick={() =>
                  handleConfirmPiece(openPickerRow, activePickerProduct)
                }
              >
                {pickedSizes[pieceKey(activeLook.key, openPickerRow)]
                  ? `Add to bag (${pickedSizes[pieceKey(activeLook.key, openPickerRow)]})`
                  : 'Choose a size'}
              </button>
            </div>
          </div>,
          document.body
        )}

      <StylingBagDialog
        open={bagOpen}
        items={bag.items}
        subtotal={bag.subtotal}
        statusMessage={bag.statusMessage}
        statusVisible={bag.statusVisible}
        onClose={() => setBagOpen(false)}
        onRemove={bag.remove}
        onExport={bag.exportShortlist}
      />
    </div>
  );
}
