'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  OVRA_LOOKS,
  getLookBundlePricing,
  getOvraProduct,
  type OvraLook,
} from '@/data/ovraCatalog';

interface OvraRunwaySectionProps {
  onAddPiece: (productId: string, size: string) => void;
  onAddBundle: (entries: Array<{ productId: string; size: string }>, message: string) => void;
}

const LOOK_COUNT = OVRA_LOOKS.length;
const STEP_RAD = (Math.PI * 2) / LOOK_COUNT;

function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

function shortestDelta(from: number, to: number): number {
  let d = (to - from) % LOOK_COUNT;
  if (d > LOOK_COUNT / 2) d -= LOOK_COUNT;
  if (d < -LOOK_COUNT / 2) d += LOOK_COUNT;
  return d;
}

export function OvraRunwaySection({
  onAddPiece,
  onAddBundle,
}: OvraRunwaySectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hotPin, setHotPin] = useState<number | null>(null);
  const [pickedSizes, setPickedSizes] = useState<Record<string, string>>({});

  const stageRef = useRef<HTMLDivElement>(null);
  const actorRefs = useRef<Array<HTMLDivElement | null>>([]);

  const physicsRef = useRef({
    target: 0,
    pos: OVRA_LOOKS.map((_, i) => i),
    vel: new Array<number>(LOOK_COUNT).fill(0),
    isDragging: false,
    dragStartX: 0,
    dragStartTarget: 0,
    dragMoved: false,
  });

  const activeLook: OvraLook = OVRA_LOOKS[activeIndex];
  const bundlePricing = getLookBundlePricing(activeLook);

  const goToLook = useCallback((nextIdx: number) => {
    const normalized = mod(nextIdx, LOOK_COUNT);
    const cur = physicsRef.current.target;
    const delta = shortestDelta(mod(cur, LOOK_COUNT), normalized);
    physicsRef.current.target = cur + delta;
    setActiveIndex(normalized);
  }, []);

  // Autoplay
  useEffect(() => {
    if (!playing) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      if (!physicsRef.current.isDragging) {
        goToLook(activeIndex + 1);
      }
    }, 5200);
    return () => window.clearInterval(id);
  }, [playing, activeIndex, goToLook]);

  // 3D Spring Stage Physics Loop
  useEffect(() => {
    let rafId = 0;
    let last = performance.now();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const phys = physicsRef.current;
      const stageW = stageRef.current?.clientWidth || 640;
      const rx = Math.min(240, stageW * 0.34);
      const rz = 160;

      for (let i = 0; i < LOOK_COUNT; i++) {
        const goal = i - phys.target;
        if (reduced) {
          phys.pos[i] = goal;
          phys.vel[i] = 0;
        } else {
          const force = (goal - phys.pos[i]) * 95;
          phys.vel[i] = (phys.vel[i] + force * dt) * Math.exp(-13 * dt);
          phys.pos[i] += phys.vel[i] * dt;
        }

        const el = actorRefs.current[i];
        if (!el) continue;

        const angle = phys.pos[i] * STEP_RAD;
        const x = Math.sin(angle) * rx;
        const z = (Math.cos(angle) - 1) * rz;
        const depthNorm = (Math.cos(angle) + 1) * 0.5;
        const scale = 0.72 + depthNorm * 0.28;
        const opacity = 0.35 + depthNorm * 0.65;
        const zIndex = Math.round(depthNorm * 20);

        el.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(zIndex);
        el.style.filter = depthNorm > 0.85 ? 'none' : `blur(${((1 - depthNorm) * 2.2).toFixed(1)}px)`;
        el.style.pointerEvents = z > -40 ? 'auto' : 'none';
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    physicsRef.current.isDragging = true;
    physicsRef.current.dragStartX = e.clientX;
    physicsRef.current.dragStartTarget = physicsRef.current.target;
    physicsRef.current.dragMoved = false;
    setPlaying(false);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!physicsRef.current.isDragging) return;
    const dx = e.clientX - physicsRef.current.dragStartX;
    if (Math.abs(dx) > 6) physicsRef.current.dragMoved = true;
    physicsRef.current.target = physicsRef.current.dragStartTarget - dx / 210;
  };

  const handlePointerUp = () => {
    if (!physicsRef.current.isDragging) return;
    physicsRef.current.isDragging = false;
    const snapped = Math.round(physicsRef.current.target);
    physicsRef.current.target = snapped;
    setActiveIndex(mod(snapped, LOOK_COUNT));
  };

  const getSizeForPiece = (productId: string) => {
    const product = getOvraProduct(productId);
    if (!product) return 'M';
    if (pickedSizes[productId]) return pickedSizes[productId];
    return product.sizes.includes('M') ? 'M' : product.sizes[0];
  };

  const handleBundleClick = () => {
    const entries = activeLook.pieces.map((p) => ({
      productId: p.productId,
      size: getSizeForPiece(p.productId),
    }));
    onAddBundle(
      entries,
      `Added ${activeLook.title} full look (${bundlePricing.priceFormatted}) to bag`
    );
  };

  return (
    <section id="runway-section" className="ovra-ecom-section" aria-label="Interactive 3D Runway">
      <div className="ovra-ecom-panel">
        <div className="ovra-section-head">
          <div>
            <span className="ovra-eyebrow">INTERACTIVE 3D LOOKBOOK</span>
            <h2 className="ovra-h2">TRY THE LOOK.</h2>
            <p className="ovra-h2-sub">
              Drag the 3D runway stage or tap any numbered pin to inspect and shop the complete misty-orchid kit.
            </p>
          </div>
          <div className="ovra-stage-controls">
            <button
              type="button"
              className="ovra-filter-pill"
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? 'Pause Stage' : 'Auto-Rotate'}
            </button>
          </div>
        </div>

        <div className="ovra-runway-grid">
          {/* Left: 3D Stage */}
          <div
            ref={stageRef}
            className="ovra-stage-box"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
          >
            <div className="ovra-stage-floor" aria-hidden="true" />
            <div className="ovra-stage-actors">
              {OVRA_LOOKS.map((look, i) => {
                const isActive = i === activeIndex;
                return (
                  <div
                    key={look.key}
                    ref={(el) => {
                      actorRefs.current[i] = el;
                    }}
                    className="ovra-actor"
                    onClick={() => {
                      if (!physicsRef.current.dragMoved) {
                        setPlaying(false);
                        goToLook(i);
                      }
                    }}
                  >
                    <div className="ovra-actor-frame">
                      <img
                        src={look.modelImage}
                        alt={look.title}
                        className="ovra-actor-img"
                        draggable={false}
                      />
                      {isActive &&
                        look.pieces.map((piece, pIdx) => (
                          <button
                            key={piece.productId}
                            type="button"
                            className={`ovra-pin ${hotPin === pIdx ? 'is-hot' : ''}`}
                            style={{ left: `${piece.pin.x}%`, top: `${piece.pin.y}%` }}
                            onMouseEnter={() => setHotPin(pIdx)}
                            onMouseLeave={() => setHotPin(null)}
                            onClick={(e) => {
                              e.stopPropagation();
                              setHotPin(pIdx);
                            }}
                            aria-label={`Inspect ${piece.tag}`}
                          >
                            {pIdx + 1}
                          </button>
                        ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="ovra-stage-hud">
              <div className="ovra-stage-controls">
                <button
                  type="button"
                  className="ovra-icon-btn"
                  aria-label="Previous look"
                  onClick={() => {
                    setPlaying(false);
                    goToLook(activeIndex - 1);
                  }}
                >
                  ‹
                </button>
                <button
                  type="button"
                  className="ovra-icon-btn"
                  aria-label="Next look"
                  onClick={() => {
                    setPlaying(false);
                    goToLook(activeIndex + 1);
                  }}
                >
                  ›
                </button>
              </div>

              <div className="ovra-stage-dots" role="tablist" aria-label="Select look">
                {OVRA_LOOKS.map((look, i) => (
                  <button
                    key={look.key}
                    type="button"
                    role="tab"
                    aria-selected={i === activeIndex}
                    aria-label={look.title}
                    className={`ovra-dot ${i === activeIndex ? 'is-active' : ''}`}
                    onClick={() => {
                      setPlaying(false);
                      goToLook(i);
                    }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right: Shop This Look */}
          <aside className="ovra-look-panel" aria-label="Shop active look">
            <div>
              <div className="ovra-look-meta">
                <div>
                  <span className="ovra-look-num">
                    LOOK {activeLook.number} / 0{LOOK_COUNT}
                  </span>
                  <h3 className="ovra-look-title">{activeLook.title}</h3>
                </div>
              </div>
              <p className="ovra-h2-sub" style={{ marginTop: 10, marginBottom: 16 }}>
                {activeLook.subtitle}
              </p>

              <ul className="ovra-look-list">
                {activeLook.pieces.map((piece, idx) => {
                  const product = getOvraProduct(piece.productId);
                  if (!product) return null;
                  const currentSize = getSizeForPiece(product.id);
                  return (
                    <li
                      key={`${activeLook.key}-${product.id}`}
                      className={`ovra-look-item ${hotPin === idx ? 'is-hot' : ''}`}
                      onMouseEnter={() => setHotPin(idx)}
                      onMouseLeave={() => setHotPin(null)}
                    >
                      <img
                        src={product.image}
                        alt={product.title}
                        className="ovra-look-thumb"
                      />
                      <div>
                        <span className="ovra-look-tag">
                          0{idx + 1} · {piece.tag}
                        </span>
                        <h4 className="ovra-look-name">{product.title}</h4>
                        <div className="ovra-look-price">{product.priceFormatted}</div>
                        <div className="ovra-size-row">
                          {product.sizes.map((sz) => (
                            <button
                              key={sz}
                              type="button"
                              className={`ovra-size-chip ${currentSize === sz ? 'is-selected' : ''}`}
                              onClick={() =>
                                setPickedSizes((prev) => ({
                                  ...prev,
                                  [product.id]: sz,
                                }))
                              }
                            >
                              {sz}
                            </button>
                          ))}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="ovra-add-mini"
                        onClick={() => onAddPiece(product.id, currentSize)}
                      >
                        + Add
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <button
              type="button"
              className="ovra-bundle-btn"
              onClick={handleBundleClick}
            >
              <span>Shop Full Look (Save ${bundlePricing.savings})</span>
              <span>{bundlePricing.priceFormatted}</span>
            </button>
          </aside>
        </div>
      </div>
    </section>
  );
}
