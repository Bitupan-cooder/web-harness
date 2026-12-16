'use client';

import React from 'react';

interface SiteHeaderProps {
  bagCount: number;
  onOpenBag: () => void;
}

export function SiteHeader({ bagCount, onOpenBag }: SiteHeaderProps) {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <a
          href="#top"
          className="site-header__brand"
          aria-label="Nike Home"
        >
          <svg
            className="site-header__swoosh"
            viewBox="0 0 68 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M67.6 1.8c-1.8.8-38.4 16.5-49.2 19.8-6.4 1.9-12.5 1.4-15.6-2.4-3-3.7-2.4-10.3 2.1-16.8-.9 3.6-.8 7.1 1.7 9.5 2.7 2.6 7.5 2.7 13.7.7 9.4-3.1 47.3-10.8 47.3-10.8z" />
          </svg>
        </a>

        <nav aria-label="Primary">
          <a href="#home" className="site-header__link">
            Home
          </a>
          <a href="#nike-orbit" className="site-header__link">
            Nike Orbit
          </a>
          <a href="#hand-rail-pro" className="site-header__link">
            Hand Rail Pro
          </a>
          <a href="#runway" className="site-header__link" aria-current="page">
            Runway
          </a>
        </nav>

        <button
          type="button"
          className="site-header__bag"
          onClick={onOpenBag}
          aria-label={`Open styling bag (${bagCount} ${bagCount === 1 ? 'item' : 'items'})`}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            aria-hidden="true"
          >
            <path d="M2.5 5.5h11l-.9 8.5H3.4L2.5 5.5z" />
            <path d="M5.5 5.5V4a2.5 2.5 0 0 1 5 0v1.5" />
          </svg>
          <span>Bag</span>
          <span
            className="site-header__bag-count"
            data-cart-count={bagCount}
            data-empty={bagCount === 0 ? 'true' : 'false'}
          >
            {bagCount}
          </span>
        </button>
      </div>
    </header>
  );
}
