'use client';

import React, { useState } from 'react';
import { getOvraProduct, type OvraProduct } from '@/data/ovraCatalog';
import type { BagItem } from '@/hooks/useStylingBag';

/* =========================================================
   SHOPPING BAG DRAWER
   ========================================================= */
interface BagDrawerProps {
  open: boolean;
  items: BagItem[];
  subtotal: number;
  onClose: () => void;
  onUpdateQty: (productId: string, size: string, delta: number) => void;
  onRemove: (productId: string, size: string) => void;
  onClear: () => void;
  onNotify: (msg: string) => void;
}

export function OvraBagDrawer({
  open,
  items,
  subtotal,
  onClose,
  onUpdateQty,
  onRemove,
  onClear,
  onNotify,
}: BagDrawerProps) {
  const [promo, setPromo] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [checkedOut, setCheckedOut] = useState(false);

  if (!open) return null;

  const freeShippingThreshold = 200;
  const remaining = Math.max(0, freeShippingThreshold - subtotal);
  const progress = Math.min(100, (subtotal / freeShippingThreshold) * 100);
  const discount = promoApplied ? subtotal * 0.15 : 0;
  const finalTotal = Math.max(0, subtotal - discount);

  const handlePromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (promo.trim().toUpperCase() === 'OVRA15') {
      setPromoApplied(true);
      onNotify('Promo OVRA15 applied: 15% off!');
    } else {
      onNotify('Try promo code OVRA15 for 15% off');
    }
  };

  const handleCheckout = () => {
    setCheckedOut(true);
    onClear();
    onNotify('Order confirmed! Thank you for shopping OVRA.');
  };

  return (
    <div
      className="ovra-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setCheckedOut(false);
          onClose();
        }
      }}
    >
      <div className="ovra-drawer">
        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingBottom: 16,
              borderBottom: '1px solid rgba(201,182,207,0.45)',
            }}
          >
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 720, letterSpacing: '-0.02em' }}>
              YOUR BAG ({items.reduce((s, i) => s + i.qty, 0)})
            </h2>
            <button
              type="button"
              className="ovra-icon-btn"
              onClick={() => {
                setCheckedOut(false);
                onClose();
              }}
              aria-label="Close bag"
            >
              ✕
            </button>
          </div>

          {/* Free Shipping Bar */}
          <div style={{ marginTop: 14, marginBottom: 16 }}>
            <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 6 }}>
              {remaining === 0
                ? 'You unlocked complimentary express shipping!'
                : `Add $${remaining.toFixed(0)} more for complimentary express shipping`}
            </div>
            <div
              style={{
                height: 6,
                borderRadius: 999,
                background: 'rgba(201,182,207,0.35)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${progress}%`,
                  height: '100%',
                  background: 'var(--pill)',
                  transition: 'width 0.3s ease',
                }}
              />
            </div>
          </div>

          {checkedOut ? (
            <div
              style={{
                padding: 24,
                borderRadius: 20,
                background: '#ffffff',
                textAlign: 'center',
                marginTop: 20,
              }}
            >
              <div style={{ fontSize: 28, marginBottom: 8 }}>✦</div>
              <h3 style={{ margin: '0 0 8px', fontSize: 18 }}>Order Confirmed</h3>
              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--muted)', lineHeight: 1.5 }}>
                Your OVRA Orchid Winter Drop order is being prepared. A confirmation receipt has been sent to your inbox.
              </p>
              <button
                type="button"
                className="ovra-cta-pill ovra-cta-pill--dark"
                style={{ marginTop: 18 }}
                onClick={() => {
                  setCheckedOut(false);
                  onClose();
                }}
              >
                Continue Shopping
              </button>
            </div>
          ) : items.length === 0 ? (
            <p style={{ color: 'var(--muted)', fontSize: 14, marginTop: 28, textAlign: 'center' }}>
              Your bag is empty. Add any knitwear piece or full runway look to get started.
            </p>
          ) : (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
                maxHeight: '52vh',
                overflowY: 'auto',
                paddingRight: 4,
              }}
            >
              {items.map((item) => {
                const product = getOvraProduct(item.productId);
                if (!product) return null;
                return (
                  <div
                    key={`${item.productId}-${item.size}`}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '64px 1fr auto',
                      gap: 12,
                      alignItems: 'center',
                      padding: 10,
                      borderRadius: 16,
                      background: '#ffffff',
                    }}
                  >
                    <img
                      src={product.image}
                      alt={product.title}
                      style={{
                        width: 64,
                        height: 76,
                        borderRadius: 10,
                        objectFit: 'cover',
                      }}
                    />
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: 650 }}>{product.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                        Size {item.size} · {product.priceFormatted}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
                        <button
                          type="button"
                          className="ovra-size-chip"
                          onClick={() => onUpdateQty(item.productId, item.size, -1)}
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span style={{ fontSize: 12, fontWeight: 600 }}>{item.qty}</span>
                        <button
                          type="button"
                          className="ovra-size-chip"
                          onClick={() => onUpdateQty(item.productId, item.size, 1)}
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemove(item.productId, item.size)}
                      style={{
                        background: 'none',
                        border: 0,
                        fontSize: 12,
                        color: 'var(--muted)',
                        textDecoration: 'underline',
                      }}
                    >
                      Remove
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {items.length > 0 && !checkedOut && (
          <div style={{ borderTop: '1px solid rgba(201,182,207,0.45)', paddingTop: 16 }}>
            <form onSubmit={handlePromo} style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
              <input
                type="text"
                className="ovra-search-input"
                style={{ flex: 1 }}
                placeholder="Promo code (try OVRA15)"
                value={promo}
                onChange={(e) => setPromo(e.target.value)}
              />
              <button type="submit" className="ovra-filter-pill">
                Apply
              </button>
            </form>

            {promoApplied && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 13,
                  color: 'var(--muted)',
                  marginBottom: 6,
                }}
              >
                <span>OVRA15 (15% off)</span>
                <span>−${discount.toFixed(2)}</span>
              </div>
            )}

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 17,
                fontWeight: 720,
                marginBottom: 14,
              }}
            >
              <span>Total</span>
              <span>${finalTotal.toFixed(2)}</span>
            </div>

            <button
              type="button"
              className="ovra-bundle-btn"
              onClick={handleCheckout}
            >
              <span>Checkout Now</span>
              <span>${finalTotal.toFixed(2)} →</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================================================
   QUICK VIEW MODAL
   ========================================================= */
interface QuickViewProps {
  product: OvraProduct | null;
  onClose: () => void;
  onAddToBag: (productId: string, size: string) => void;
}

export function OvraQuickViewModal({ product, onClose, onAddToBag }: QuickViewProps) {
  const [size, setSize] = useState<string>('');
  if (!product) return null;

  const activeSize = size && product.sizes.includes(size)
    ? size
    : product.sizes.includes('M')
      ? 'M'
      : product.sizes[0];

  return (
    <div
      className="ovra-backdrop ovra-backdrop--center"
      role="dialog"
      aria-modal="true"
      aria-label={product.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="ovra-modal">
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="ovra-icon-btn"
            onClick={onClose}
            aria-label="Close quick view"
          >
            ✕
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 28,
            marginTop: 8,
            alignItems: 'center',
          }}
        >
          <img
            src={product.image}
            alt={product.title}
            style={{
              width: '100%',
              aspectRatio: '4 / 5',
              objectFit: 'cover',
              borderRadius: 20,
              background: '#ffffff',
            }}
          />
          <div>
            <span className="ovra-eyebrow">{product.colorName}</span>
            <h2 style={{ margin: '4px 0 6px', fontSize: 26, fontWeight: 740 }}>
              {product.title}
            </h2>
            <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 14 }}>
              {product.priceFormatted}
            </div>
            <p style={{ fontSize: 14, lineHeight: 1.55, color: 'var(--muted)', margin: '0 0 16px' }}>
              {product.description}
            </p>
            <ul style={{ margin: '0 0 18px', paddingLeft: 18, fontSize: 13, color: 'var(--ink)' }}>
              {product.fabricSpecs.map((spec) => (
                <li key={spec} style={{ marginBottom: 4 }}>
                  {spec}
                </li>
              ))}
            </ul>

            <div style={{ marginBottom: 18 }}>
              <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>SELECT SIZE</div>
              <div className="ovra-size-row">
                {product.sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    className={`ovra-size-chip ${activeSize === sz ? 'is-selected' : ''}`}
                    style={{ padding: '6px 14px', fontSize: 12 }}
                    onClick={() => setSize(sz)}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              className="ovra-bundle-btn"
              onClick={() => {
                onAddToBag(product.id, activeSize);
                onClose();
              }}
            >
              <span>Add to Bag — {activeSize}</span>
              <span>{product.priceFormatted}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   CAMPAIGN LOOKBOOK PREVIEW MODAL
   ========================================================= */
export function OvraVideoModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return (
    <div
      className="ovra-backdrop ovra-backdrop--center"
      role="dialog"
      aria-modal="true"
      aria-label="Orchid Winter Drop Campaign Film"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="ovra-modal">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 720 }}>
            OVRA — ORCHID WINTER DROP CAMPAIGN
          </h3>
          <button type="button" className="ovra-icon-btn" onClick={onClose} aria-label="Close modal">
            ✕
          </button>
        </div>
        <div
          style={{
            borderRadius: 20,
            overflow: 'hidden',
            background: 'linear-gradient(180deg, #E4D0EA, #F8F1F9)',
            padding: 24,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: 16,
          }}
        >
          <img
            src="/images/look-orchid-set.jpg"
            alt="Orchid studio look"
            style={{ width: '100%', borderRadius: 14, objectFit: 'cover', aspectRatio: '3 / 4' }}
          />
          <img
            src="/images/look-lilac-set.jpg"
            alt="Lilac fleece look"
            style={{ width: '100%', borderRadius: 14, objectFit: 'cover', aspectRatio: '3 / 4' }}
          />
          <img
            src="/images/look-plum-set.jpg"
            alt="Plum recovery look"
            style={{ width: '100%', borderRadius: 14, objectFit: 'cover', aspectRatio: '3 / 4' }}
          />
        </div>
        <p style={{ margin: '14px 0 0', fontSize: 13.5, color: 'var(--muted)' }}>
          Shot in studio for the Misty-Orchid Winter Drop. Soft 420gsm merino-blend knits and brushed thermal fleece engineered for cold mornings and late gym sessions.
        </p>
      </div>
    </div>
  );
}

/* =========================================================
   SIGN IN / UP MODAL
   ========================================================= */
export function OvraAuthModal({
  open,
  onClose,
  onSuccess,
}: {
  open: boolean;
  onClose: () => void;
  onSuccess: (email: string) => void;
}) {
  const [email, setEmail] = useState('');
  if (!open) return null;

  return (
    <div
      className="ovra-backdrop ovra-backdrop--center"
      role="dialog"
      aria-modal="true"
      aria-label="Sign in to OVRA"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="ovra-modal ovra-modal--narrow">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h3 style={{ margin: 0, fontSize: 20, fontWeight: 720 }}>OVRA MEMBER ACCESS</h3>
          <button type="button" className="ovra-icon-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        <p style={{ margin: '0 0 18px', fontSize: 13.5, color: 'var(--muted)' }}>
          Sign in or join to unlock early access to seasonal knitwear drops and 15% off with code <strong>OVRA15</strong>.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!email.trim()) return;
            onSuccess(email.trim());
            onClose();
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
        >
          <input
            type="email"
            required
            placeholder="athlete@ovra.studio"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="ovra-search-input"
            style={{ width: '100%', height: 44 }}
          />
          <button type="submit" className="ovra-bundle-btn">
            <span>Continue</span>
            <span>→</span>
          </button>
        </form>
      </div>
    </div>
  );
}
