'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getOvraProduct, type OvraProduct } from '@/data/ovraCatalog';

interface OvraKitBuilderProps {
  onAddBundle: (entries: Array<{ productId: string; size: string }>, message: string) => void;
  onQuickView: (product: OvraProduct) => void;
}

interface KitSlotConfig {
  id: string;
  slotLabel: string;
  productIds: string[];
}

const KIT_SLOTS: KitSlotConfig[] = [
  {
    id: 'layer',
    slotLabel: '01 · OUTER LAYER',
    productIds: [
      'orchid-ribbed-funnel-zip',
      'lilac-fleece-half-zip',
      'orchid-cropped-knit-zip',
    ],
  },
  {
    id: 'base',
    slotLabel: '02 · BOTTOMS & CARRY',
    productIds: ['plum-fleece-joggers', 'lilac-technical-duffel'],
  },
  {
    id: 'accessory',
    slotLabel: '03 · COLD ACCESSORY',
    productIds: [
      'lilac-fingerless-gloves',
      'sport-wrap-glasses',
      'lilac-knit-beanie',
    ],
  },
];

interface TiltedSpotlightCardProps {
  slotLabel: string;
  product: OvraProduct;
  selectedSize: string;
  optionIndex: number;
  optionCount: number;
  onSelectSize: (size: string) => void;
  onCycle: (delta: number) => void;
  onQuickView: (product: OvraProduct) => void;
}

/**
 * React Bits-inspired TiltedCard + SpotlightCard hybrid for e-commerce kit slots.
 * Uses pointer-tracked 3D perspective tilt and radial spotlight, with reduced-motion fallback.
 */
function TiltedSpotlightCard({
  slotLabel,
  product,
  selectedSize,
  optionIndex,
  optionCount,
  onSelectSize,
  onCycle,
  onQuickView,
}: TiltedSpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (reducedMotion || e.pointerType !== 'mouse') return;
      const el = cardRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rotateY = (px - 0.5) * 10;
      const rotateX = (0.5 - py) * 10;

      el.style.setProperty('--spot-x', `${(px * 100).toFixed(1)}%`);
      el.style.setProperty('--spot-y', `${(py * 100).toFixed(1)}%`);
      el.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(0)`;
    },
    [reducedMotion]
  );

  const handlePointerLeave = useCallback(() => {
    const el = cardRef.current;
    if (!el) return;
    el.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0)';
  }, []);

  return (
    <article
      ref={cardRef}
      className="ovra-kit-card"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div className="ovra-kit-spotlight" aria-hidden="true" />

      <div className="ovra-kit-card-top">
        <span className="ovra-kit-slot">{slotLabel}</span>
        <div className="ovra-kit-swap">
          <button
            type="button"
            className="ovra-kit-swap-btn"
            onClick={() => onCycle(-1)}
            aria-label={`Previous option for ${slotLabel}`}
          >
            ‹
          </button>
          <span className="ovra-kit-swap-count">
            {optionIndex + 1}/{optionCount}
          </span>
          <button
            type="button"
            className="ovra-kit-swap-btn"
            onClick={() => onCycle(1)}
            aria-label={`Next option for ${slotLabel}`}
          >
            ›
          </button>
        </div>
      </div>

      <div className="ovra-kit-media">
        <img
          src={product.image}
          alt={product.title}
          className="ovra-kit-img"
          loading="lazy"
        />
        <button
          type="button"
          className="ovra-card-quickview"
          onClick={() => onQuickView(product)}
        >
          Quick View
        </button>
      </div>

      <div className="ovra-kit-body">
        <div className="ovra-kit-meta">
          <h3 className="ovra-card-title">{product.title}</h3>
          <p className="ovra-card-sub">
            {product.subtitle} · {product.colorName}
          </p>
        </div>

        <div className="ovra-kit-footer">
          <span className="ovra-card-price">{product.priceFormatted}</span>
          <div className="ovra-size-row" style={{ marginTop: 0 }}>
            {product.sizes.map((sz) => (
              <button
                key={sz}
                type="button"
                className={`ovra-size-chip ${selectedSize === sz ? 'is-selected' : ''}`}
                onClick={() => onSelectSize(sz)}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}

export function OvraKitBuilder({
  onAddBundle,
  onQuickView,
}: OvraKitBuilderProps) {
  const [slotIndices, setSlotIndices] = useState<Record<string, number>>({
    layer: 0,
    base: 0,
    accessory: 0,
  });
  const [slotSizes, setSlotSizes] = useState<Record<string, string>>({});

  const selectedItems = useMemo(() => {
    return KIT_SLOTS.map((slot) => {
      const idx = slotIndices[slot.id] ?? 0;
      const productId = slot.productIds[idx % slot.productIds.length];
      const product = getOvraProduct(productId)!;
      const defaultSize = product.sizes.includes('M') ? 'M' : product.sizes[0];
      const size = slotSizes[product.id] || defaultSize;
      return { slot, idx, product, size };
    });
  }, [slotIndices, slotSizes]);

  const rawTotal = selectedItems.reduce((sum, item) => sum + item.product.price, 0);
  const kitPrice = Math.round(rawTotal * 0.85);
  const savings = rawTotal - kitPrice;

  const handleCycle = (slotId: string, count: number, delta: number) => {
    setSlotIndices((prev) => ({
      ...prev,
      [slotId]: (((prev[slotId] ?? 0) + delta) % count + count) % count,
    }));
  };

  const handleAddKit = () => {
    const entries = selectedItems.map((item) => ({
      productId: item.product.id,
      size: item.size,
    }));
    onAddBundle(
      entries,
      `Added 3-piece Winter Kit ($${kitPrice}.00 · Saved $${savings}) to bag`
    );
  };

  return (
    <section
      id="kit-builder-section"
      className="ovra-ecom-section"
      aria-label="Build Your Winter Kit"
    >
      <div className="ovra-ecom-panel">
        <div className="ovra-section-head">
          <div>
            <span className="ovra-eyebrow">INTERACTIVE KIT STUDIO · SAVE 15%</span>
            <h2 className="ovra-h2">BUILD YOUR WINTER KIT.</h2>
            <p className="ovra-h2-sub">
              Mix and match any layer, bottom, and cold-session accessory. Swap pieces below to unlock an automatic 15% kit bundle discount.
            </p>
          </div>
        </div>

        <div className="ovra-kit-grid">
          {selectedItems.map(({ slot, idx, product, size }) => (
            <TiltedSpotlightCard
              key={slot.id}
              slotLabel={slot.slotLabel}
              product={product}
              selectedSize={size}
              optionIndex={idx}
              optionCount={slot.productIds.length}
              onSelectSize={(sz) =>
                setSlotSizes((prev) => ({ ...prev, [product.id]: sz }))
              }
              onCycle={(delta) => handleCycle(slot.id, slot.productIds.length, delta)}
              onQuickView={onQuickView}
            />
          ))}
        </div>

        <div className="ovra-kit-summary">
          <div className="ovra-kit-summary-copy">
            <span className="ovra-eyebrow">3-PIECE CUSTOM KIT</span>
            <div className="ovra-kit-summary-items">
              {selectedItems.map((i) => i.product.title).join(' + ')}
            </div>
          </div>

          <div className="ovra-kit-summary-actions">
            <div className="ovra-kit-pricing">
              <span className="ovra-card-compare">${rawTotal}.00</span>
              <span className="ovra-kit-total">${kitPrice}.00</span>
              <span className="ovra-kit-save">Save ${savings}</span>
            </div>
            <button
              type="button"
              className="ovra-bundle-btn ovra-kit-cta"
              onClick={handleAddKit}
            >
              <span>Add 3-Piece Kit to Bag</span>
              <span>${kitPrice}.00 →</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
