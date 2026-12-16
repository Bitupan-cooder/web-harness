'use client';

import React, { useMemo, useState } from 'react';
import {
  OVRA_PRODUCT_LIST,
  type GenderFilter,
  type OvraProduct,
} from '@/data/ovraCatalog';

interface OvraShopSectionProps {
  activeFilter: GenderFilter;
  onChangeFilter: (f: GenderFilter) => void;
  onAddToBag: (productId: string, size: string) => void;
  onQuickView: (product: OvraProduct) => void;
}

const FILTER_TABS: Array<{ id: GenderFilter; label: string }> = [
  { id: 'all', label: 'All Drop' },
  { id: 'women', label: 'Women' },
  { id: 'men', label: 'Men' },
  { id: 'trending', label: 'Trending' },
  { id: 'seasonal', label: 'Seasonal' },
  { id: 'accessories', label: 'Accessories' },
];

export function OvraShopSection({
  activeFilter,
  onChangeFilter,
  onAddToBag,
  onQuickView,
}: OvraShopSectionProps) {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [cardSizes, setCardSizes] = useState<Record<string, string>>({});

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = OVRA_PRODUCT_LIST.filter((p) => {
      if (activeFilter === 'women' && p.gender !== 'women' && p.gender !== 'unisex') return false;
      if (activeFilter === 'men' && p.gender !== 'men' && p.gender !== 'unisex') return false;
      if (activeFilter === 'trending' && !p.trending) return false;
      if (activeFilter === 'seasonal' && !p.seasonal) return false;
      if (activeFilter === 'accessories' && p.category !== 'accessories') return false;
      if (q) {
        const hay = `${p.title} ${p.subtitle} ${p.colorName} ${p.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [activeFilter, search, sortBy]);

  const getSize = (p: OvraProduct) =>
    cardSizes[p.id] || (p.sizes.includes('M') ? 'M' : p.sizes[0]);

  return (
    <section id="shop-section" className="ovra-ecom-section" aria-label="Shop OVRA Winter Drop">
      <div className="ovra-ecom-panel ovra-ecom-panel--alt">
        <div className="ovra-section-head">
          <div>
            <span className="ovra-eyebrow">WINTER DROP · {filteredProducts.length} PIECES</span>
            <h2 className="ovra-h2">THE ORCHID COLLECTION.</h2>
            <p className="ovra-h2-sub">
              Soft knit layers, brushed thermal fleece, and cold-weather studio accessories crafted for every workout.
            </p>
          </div>
        </div>

        <div className="ovra-shop-controls">
          <div className="ovra-filter-pills" role="tablist" aria-label="Filter collection">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeFilter === tab.id}
                className={`ovra-filter-pill ${activeFilter === tab.id ? 'is-active' : ''}`}
                onClick={() => onChangeFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="ovra-shop-search-wrap">
            <input
              type="search"
              className="ovra-search-input"
              placeholder="Search knit, fleece, lilac..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search products"
            />
            <select
              className="ovra-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label="Sort products"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div className="ovra-product-grid">
          {filteredProducts.map((product) => {
            const selectedSize = getSize(product);
            return (
              <article key={product.id} className="ovra-card">
                <div className="ovra-card-media">
                  <img
                    src={product.image}
                    alt={product.title}
                    className="ovra-card-img"
                    loading="lazy"
                  />
                  {product.badge && (
                    <span className="ovra-card-badge">{product.badge}</span>
                  )}
                  <button
                    type="button"
                    className="ovra-card-quickview"
                    onClick={() => onQuickView(product)}
                  >
                    Quick View
                  </button>
                </div>

                <div className="ovra-card-body">
                  <div>
                    <h3 className="ovra-card-title">{product.title}</h3>
                    <p className="ovra-card-sub">
                      {product.subtitle} · {product.colorName}
                    </p>
                    <div className="ovra-card-price-row">
                      <span className="ovra-card-price">{product.priceFormatted}</span>
                      {product.compareAtPrice && (
                        <span className="ovra-card-compare">
                          ${product.compareAtPrice}.00
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="ovra-card-actions">
                    <div className="ovra-size-row" style={{ marginTop: 0 }}>
                      {product.sizes.map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          className={`ovra-size-chip ${selectedSize === sz ? 'is-selected' : ''}`}
                          onClick={() =>
                            setCardSizes((prev) => ({ ...prev, [product.id]: sz }))
                          }
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="ovra-card-add"
                      onClick={() => onAddToBag(product.id, selectedSize)}
                    >
                      Add
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {filteredProducts.length === 0 && (
          <div style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--muted)' }}>
            No pieces match your filter.{' '}
            <button
              type="button"
              className="ovra-filter-pill"
              style={{ marginLeft: 8 }}
              onClick={() => {
                setSearch('');
                onChangeFilter('all');
              }}
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
