'use client';

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { getOvraProduct, isValidOvraBagItem } from '@/data/ovraCatalog';

export const BAG_STORAGE_KEY = 'ovra-bag-v1';
const TOAST_DURATION_MS = 2600;

export interface BagItem {
  productId: string;
  size: string;
  qty: number;
}

const EMPTY_BAG: BagItem[] = [];
const listeners = new Set<() => void>();
let cachedBag: BagItem[] | null = null;

function readStoredBag(): BagItem[] {
  if (typeof window === 'undefined') return EMPTY_BAG;
  try {
    const raw = window.localStorage.getItem(BAG_STORAGE_KEY);
    if (!raw) return EMPTY_BAG;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY_BAG;
    const valid: BagItem[] = [];
    for (const entry of parsed) {
      if (
        entry &&
        typeof entry === 'object' &&
        typeof (entry as BagItem).productId === 'string' &&
        typeof (entry as BagItem).size === 'string' &&
        isValidOvraBagItem((entry as BagItem).productId, (entry as BagItem).size)
      ) {
        const qty =
          typeof (entry as BagItem).qty === 'number' && (entry as BagItem).qty > 0
            ? Math.floor((entry as BagItem).qty)
            : 1;
        valid.push({
          productId: (entry as BagItem).productId,
          size: (entry as BagItem).size,
          qty,
        });
      }
    }
    return valid;
  } catch {
    return EMPTY_BAG;
  }
}

function getBagSnapshot(): BagItem[] {
  if (cachedBag === null) {
    cachedBag = readStoredBag();
  }
  return cachedBag;
}

function getServerBagSnapshot(): BagItem[] {
  return EMPTY_BAG;
}

function subscribeBag(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function updateBag(updater: (prev: BagItem[]) => BagItem[]) {
  const next = updater(getBagSnapshot());
  cachedBag = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota / privacy mode failures
    }
  }
  for (const listener of listeners) {
    listener();
  }
}

export function useStylingBag() {
  const items = useSyncExternalStore(
    subscribeBag,
    getBagSnapshot,
    getServerBagSnapshot
  );
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [statusVisible, setStatusVisible] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showStatus = useCallback((message: string) => {
    setStatusMessage(message);
    setStatusVisible(true);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setStatusVisible(false);
    }, TOAST_DURATION_MS);
  }, []);

  const add = useCallback(
    (productId: string, size: string, silent = false) => {
      if (!isValidOvraBagItem(productId, size)) return;
      updateBag((prev) => {
        const existingIndex = prev.findIndex(
          (item) => item.productId === productId && item.size === size
        );
        if (existingIndex >= 0) {
          const next = [...prev];
          next[existingIndex] = {
            ...next[existingIndex],
            qty: next[existingIndex].qty + 1,
          };
          return next;
        }
        return [...prev, { productId, size, qty: 1 }];
      });
      if (!silent) {
        const product = getOvraProduct(productId);
        showStatus(
          product
            ? `Added ${product.title} (${size}) to bag`
            : 'Added to bag'
        );
      }
    },
    [showStatus]
  );

  const addMany = useCallback(
    (entries: Array<{ productId: string; size: string }>, message?: string) => {
      const validEntries = entries.filter((e) => isValidOvraBagItem(e.productId, e.size));
      if (validEntries.length === 0) return;
      updateBag((prev) => {
        const next = [...prev];
        for (const entry of validEntries) {
          const idx = next.findIndex(
            (item) => item.productId === entry.productId && item.size === entry.size
          );
          if (idx >= 0) {
            next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
          } else {
            next.push({ productId: entry.productId, size: entry.size, qty: 1 });
          }
        }
        return next;
      });
      if (message) {
        showStatus(message);
      }
    },
    [showStatus]
  );

  const updateQty = useCallback((productId: string, size: string, delta: number) => {
    updateBag((prev) => {
      const next: BagItem[] = [];
      for (const item of prev) {
        if (item.productId === productId && item.size === size) {
          const nextQty = item.qty + delta;
          if (nextQty > 0) {
            next.push({ ...item, qty: nextQty });
          }
        } else {
          next.push(item);
        }
      }
      return next;
    });
  }, []);

  const remove = useCallback(
    (productId: string, size: string) => {
      updateBag((prev) =>
        prev.filter((item) => !(item.productId === productId && item.size === size))
      );
      const product = getOvraProduct(productId);
      showStatus(
        product ? `Removed ${product.title} (${size})` : 'Removed from bag'
      );
    },
    [showStatus]
  );

  const clearBag = useCallback(() => {
    updateBag(() => []);
  }, []);

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.qty, 0),
    [items]
  );

  const subtotal = useMemo(() => {
    return items.reduce((sum, item) => {
      const product = getOvraProduct(item.productId);
      return sum + (product ? product.price * item.qty : 0);
    }, 0);
  }, [items]);

  const exportShortlist = useCallback(() => {
    if (items.length === 0 || typeof window === 'undefined') return;
    const lines = ['OVRA — EVERY WORKOUT SHORTLIST', '==============================', ''];
    for (const item of items) {
      const product = getOvraProduct(item.productId);
      if (!product) continue;
      lines.push(`${product.title} — Size ${item.size} × ${item.qty} (${product.priceFormatted})`);
    }
    lines.push('', `Subtotal: $${subtotal.toFixed(2)}`);
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ovra-shortlist.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showStatus('Downloaded ovra-shortlist.txt');
  }, [items, subtotal, showStatus]);

  return {
    items,
    totalCount,
    subtotal,
    statusMessage,
    statusVisible,
    showStatus,
    add,
    addMany,
    updateQty,
    remove,
    clearBag,
    exportShortlist,
  };
}
