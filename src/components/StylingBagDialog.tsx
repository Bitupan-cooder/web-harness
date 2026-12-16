'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { getProduct } from '@/data/catalog';
import type { BagItem } from '@/hooks/useStylingBag';

interface StylingBagDialogProps {
  open: boolean;
  items: BagItem[];
  subtotal: number;
  statusMessage: string;
  statusVisible: boolean;
  onClose: () => void;
  onRemove: (productId: string, size: string) => void;
  onExport: () => void;
}

export function StylingBagDialog({
  open,
  items,
  subtotal,
  statusMessage,
  statusVisible,
  onClose,
  onRemove,
  onExport,
}: StylingBagDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reduced) {
        gsap.fromTo(
          dialog,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.24, ease: 'power2.out', clearProps: 'transform,opacity' }
        );
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) {
      onClose();
    }
  };

  return (
    <>
      <dialog
        id="bag-dialog"
        ref={dialogRef}
        aria-labelledby="bag-dialog-title"
        onCancel={(e) => {
          e.preventDefault();
          onClose();
        }}
        onClick={handleBackdropClick}
      >
        <div className="bag-dlg__inner">
          <div className="bag-dlg__head">
            <h2 id="bag-dialog-title" className="bag-dlg__title">
              Styling Bag
            </h2>
            <button
              type="button"
              className="bag-dlg__close"
              onClick={onClose}
              aria-label="Close styling bag"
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
                <path d="M2 2l10 10M12 2L2 12" />
              </svg>
            </button>
          </div>

          <div className="bag-dlg__body">
            {items.length === 0 ? (
              <p className="bag-dlg__empty">
                Your styling bag is empty. Select a size on any piece or add a full look.
              </p>
            ) : (
              <ul className="bag-dlg__list">
                {items.map((item) => {
                  const product = getProduct(item.productId);
                  if (!product) return null;
                  return (
                    <li
                      key={`${item.productId}-${item.size}`}
                      className="bag-dlg__item"
                    >
                      <img
                        src={product.image}
                        alt={product.title}
                        className="bag-dlg__thumb"
                        width={56}
                        height={70}
                      />
                      <div className="bag-dlg__meta">
                        <span className="bag-dlg__name">{product.title}</span>
                        <span className="bag-dlg__sub">
                          Size {item.size} · Qty {item.qty} · {product.priceFormatted}
                        </span>
                      </div>
                      <button
                        type="button"
                        className="bag-dlg__remove"
                        onClick={() => onRemove(item.productId, item.size)}
                        aria-label={`Remove ${product.title} size ${item.size}`}
                      >
                        Remove
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="bag-dlg__foot">
            <div className="bag-dlg__subrow">
              <span>Reference subtotal</span>
              <strong>${subtotal.toFixed(2)}</strong>
            </div>
            <button
              type="button"
              className="bag-dlg__export"
              disabled={items.length === 0}
              onClick={onExport}
            >
              Download outfit shortlist
            </button>
          </div>
        </div>
      </dialog>

      <div
        id="bag-status"
        role="status"
        aria-live="polite"
        className={statusVisible ? 'is-visible' : undefined}
      >
        {statusMessage}
      </div>
    </>
  );
}
