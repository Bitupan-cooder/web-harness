'use client';

import { useEffect, useState } from 'react';
import {
  PARCEL_CATALOG,
  SOLD_ARCHIVE,
  TEA_TOWN_BRAND,
  buildOrderSlipText,
  buildWhatsAppUrl,
  formatInr,
  type ParcelCategory,
  type ParcelItem,
} from '@/data/teaTownCatalog';

type LedgerTab = 'All Parcels' | ParcelCategory | 'Sold Archive';

const LEDGER_TABS: LedgerTab[] = [
  'All Parcels',
  'Thrifted Hoodies',
  'Custom Designs',
  'Accessories & Caps',
  'Sold Archive',
];

export function TeaTownStorefront() {
  const [activeTab, setActiveTab] = useState<LedgerTab>('All Parcels');
  const [slipItems, setSlipItems] = useState<ParcelItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const isInSlip = (id: string) => slipItems.some((item) => item.id === id);

  const toggleSlipItem = (item: ParcelItem) => {
    setSlipItems((prev) => {
      const exists = prev.some((entry) => entry.id === item.id);
      if (exists) {
        return prev.filter((entry) => entry.id !== item.id);
      }
      return [...prev, item];
    });
  };

  const removeSlipItem = (id: string) => {
    setSlipItems((prev) => prev.filter((entry) => entry.id !== id));
  };

  const handleCopySlip = async () => {
    const text = buildOrderSlipText(slipItems);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const filteredParcels =
    activeTab === 'All Parcels'
      ? PARCEL_CATALOG
      : activeTab === 'Sold Archive'
        ? []
        : PARCEL_CATALOG.filter((item) => item.category === activeTab);

  const slipTotal = slipItems.reduce((sum, item) => sum + item.priceInr, 0);
  const primaryContact = TEA_TOWN_BRAND.contacts[0];
  const secondaryContact = TEA_TOWN_BRAND.contacts[1];

  return (
    <>
      <header className="tt-header">
        <div className="tt-container tt-header-inner">
          <a href="#top" className="tt-brand">
            <img
              src={TEA_TOWN_BRAND.crest}
              alt="Tea Town Thrift crest"
              width={42}
              height={42}
              className="tt-brand-crest"
            />
            <span className="tt-brand-text">
              <span className="tt-brand-name">{TEA_TOWN_BRAND.name}</span>
              <span className="tt-brand-sub">
                {TEA_TOWN_BRAND.location} ({TEA_TOWN_BRAND.handle})
              </span>
            </span>
          </a>

          <nav className="tt-nav" aria-label="Primary navigation">
            <a href="#ledger" className="tt-nav-link">
              Parcel Ledger
            </a>
            <a href="#policy" className="tt-nav-link">
              Order Policy
            </a>
            <a href="#contact" className="tt-nav-link">
              Order Desk
            </a>
          </nav>

          <button
            type="button"
            className="tt-slip-trigger"
            onClick={() => setDrawerOpen(true)}
            aria-label={`Open order slip with ${slipItems.length} parcel(s)`}
          >
            <span>Order Slip</span>
            <span className="tt-slip-count">{slipItems.length}</span>
          </button>
        </div>
      </header>

      <main id="top">
        <section className="tt-hero" aria-labelledby="hero-heading">
          <div className="tt-container tt-hero-grid">
            <div className="tt-hero-copy">
              <h1 id="hero-heading" className="tt-hero-title">
                Curated thrift parcels from Moranhat.
              </h1>
              <p className="tt-hero-lead">
                One-of-one vintage hoodies, custom-reworked jackets, and embroidered fitted caps.
              </p>

              <div className="tt-hero-actions">
                <a href="#ledger" className="tt-btn-primary">
                  Browse parcel ledger
                </a>
                <a
                  href={buildWhatsAppUrl(primaryContact.whatsappBase, slipItems)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tt-btn-secondary"
                >
                  WhatsApp order desk
                </a>
              </div>

              <div className="tt-hero-facts">
                <div>
                  <span className="tt-fact-label">Dispatch origin</span>
                  <span className="tt-fact-value">{TEA_TOWN_BRAND.location}</span>
                </div>
                <div>
                  <span className="tt-fact-label">Payment terms</span>
                  <span className="tt-fact-value">Prepaid UPI or Bank Transfer</span>
                </div>
                <div>
                  <span className="tt-fact-label">Return policy</span>
                  <span className="tt-fact-value">{TEA_TOWN_BRAND.policyHeadline}</span>
                </div>
              </div>
            </div>

            <div className="tt-hero-plate">
              <div className="tt-hero-frame">
                <img
                  src={PARCEL_CATALOG[0].image}
                  alt={PARCEL_CATALOG[0].alt}
                  width={720}
                  height={540}
                  className="tt-hero-img"
                />
                <div className="tt-hero-caption">
                  <span>
                    {PARCEL_CATALOG[0].parcelNumber}: {PARCEL_CATALOG[0].title}
                  </span>
                  <span>{PARCEL_CATALOG[0].priceLabel}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="ledger" className="tt-ledger-section" aria-labelledby="ledger-heading">
          <div className="tt-container">
            <div className="tt-section-head">
              <div>
                <h2 id="ledger-heading" className="tt-section-title">
                  Moranhat Parcel Ledger
                </h2>
                <p className="tt-section-note">
                  Each lot is a single archived piece. Add parcels to your slip or message directly to book.
                </p>
              </div>
              <a
                href={TEA_TOWN_BRAND.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="tt-btn-secondary"
              >
                {TEA_TOWN_BRAND.handle} ({TEA_TOWN_BRAND.postsCount}, {TEA_TOWN_BRAND.followersCount})
              </a>
            </div>

            <div className="tt-tabs" role="tablist" aria-label="Parcel categories">
              {LEDGER_TABS.map((tab) => {
                const isActive = activeTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`tt-tab ${isActive ? 'tt-tab-active' : ''}`}
                    onClick={() => setActiveTab(tab)}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>

            {activeTab === 'Sold Archive' ? (
              <div className="tt-archive-wrap" aria-label="Sold parcel archive">
                <div className="tt-archive-intro">
                  <span>
                    Recent dispatches from the {TEA_TOWN_BRAND.handle} Sold highlight ({TEA_TOWN_BRAND.postsCount},{' '}
                    {TEA_TOWN_BRAND.followersCount}).
                  </span>
                  <span>All archived lots are claimed.</span>
                </div>

                <div className="tt-archive-row tt-archive-row-head">
                  <span>Reference</span>
                  <span>Garment</span>
                  <span className="tt-archive-hide-mobile">Category</span>
                  <span className="tt-archive-hide-mobile">Size</span>
                  <span>Dispatch</span>
                </div>

                {SOLD_ARCHIVE.map((entry) => (
                  <div key={entry.id} className="tt-archive-row">
                    <span>{entry.parcelNumber}</span>
                    <span>{entry.title}</span>
                    <span className="tt-archive-hide-mobile">{entry.category}</span>
                    <span className="tt-archive-hide-mobile">{entry.size}</span>
                    <span className="tt-archive-status">
                      {entry.status}, {entry.destination}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="tt-parcel-grid">
                {filteredParcels.map((item) => {
                  const added = isInSlip(item.id);
                  return (
                    <article key={item.id} className="tt-parcel-lot">
                      <div className="tt-parcel-media">
                        <img
                          src={item.image}
                          alt={item.alt}
                          width={640}
                          height={800}
                          className="tt-parcel-img"
                        />
                      </div>

                      <div className="tt-parcel-meta">
                        <span>{item.parcelNumber}</span>
                        <span>{item.edition}</span>
                      </div>

                      <h3 className="tt-parcel-title">{item.title}</h3>
                      <p className="tt-parcel-provenance">{item.provenance}</p>

                      <div className="tt-parcel-specs">
                        <span>
                          {item.category}, Size {item.size}
                        </span>
                        <span className="tt-parcel-price">{item.priceLabel}</span>
                      </div>

                      <div className="tt-parcel-actions">
                        <button
                          type="button"
                          className={`tt-btn-lot ${added ? 'tt-btn-lot-added' : ''}`}
                          onClick={() => toggleSlipItem(item)}
                        >
                          {added ? 'Added to Order Slip' : 'Add to Order Slip'}
                        </button>
                        <a
                          href={buildWhatsAppUrl(primaryContact.whatsappBase, [item])}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="tt-btn-wa-inline"
                          aria-label={`Order ${item.title} on WhatsApp`}
                        >
                          WhatsApp
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        <section id="policy" className="tt-band-dark" aria-labelledby="policy-heading">
          <div className="tt-container tt-policy-grid">
            <div>
              <h2 id="policy-heading" className="tt-policy-title">
                Dispatch Terms &amp; Policy
              </h2>
              <p className="tt-policy-copy">
                Every garment is inspected, measured, and packed from Moranhat, Assam. Please review our
                terms before confirming your parcel.
              </p>

              <ul className="tt-policy-list">
                <li className="tt-policy-item">
                  <span className="tt-policy-key">Order Policy</span>
                  <span>{TEA_TOWN_BRAND.policyHeadline}</span>
                </li>
                <li className="tt-policy-item">
                  <span className="tt-policy-key">Payment</span>
                  <span>{TEA_TOWN_BRAND.paymentMethod}</span>
                </li>
                <li className="tt-policy-item">
                  <span className="tt-policy-key">Pickup &amp; Shipping</span>
                  <span>{TEA_TOWN_BRAND.shippingNote}</span>
                </li>
              </ul>
            </div>

            <div id="contact">
              <h2 className="tt-policy-title">Direct Order Desk</h2>
              <p className="tt-policy-copy">
                Send your Order Slip via WhatsApp or call directly to confirm availability and UPI details.
              </p>

              <div className="tt-contact-desk">
                {TEA_TOWN_BRAND.contacts.map((contact) => (
                  <div key={contact.display} className="tt-contact-row">
                    <div>
                      <span className="tt-contact-label">{contact.label}</span>
                      <span className="tt-contact-number">{contact.display}</span>
                    </div>

                    <div className="tt-contact-links">
                      <a href={contact.tel} className="tt-btn-on-dark">
                        Call
                      </a>
                      <a
                        href={buildWhatsAppUrl(contact.whatsappBase, slipItems)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="tt-btn-on-dark tt-btn-on-dark-primary"
                      >
                        WhatsApp
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="tt-footer">
        <div className="tt-container tt-footer-inner">
          <div className="tt-footer-brand">
            <img
              src={TEA_TOWN_BRAND.crest}
              alt="Tea Town Thrift crest"
              width={28}
              height={28}
              className="tt-brand-crest"
            />
            <span>
              {TEA_TOWN_BRAND.name}, {TEA_TOWN_BRAND.location}
            </span>
          </div>

          <div className="tt-footer-links">
            <a href={TEA_TOWN_BRAND.instagramUrl} target="_blank" rel="noopener noreferrer">
              {TEA_TOWN_BRAND.handle}
            </a>
            <a href={primaryContact.tel}>{primaryContact.display}</a>
            <a href={secondaryContact.tel}>{secondaryContact.display}</a>
            <span>{TEA_TOWN_BRAND.policyHeadline}</span>
          </div>
        </div>
      </footer>

      <div
        className={`tt-drawer-backdrop ${drawerOpen ? 'tt-drawer-backdrop-open' : ''}`}
        onClick={() => setDrawerOpen(false)}
        aria-hidden={!drawerOpen}
      />

      <aside
        className={`tt-drawer ${drawerOpen ? 'tt-drawer-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Parcel Order Slip"
        aria-hidden={!drawerOpen}
      >
        <div className="tt-drawer-head">
          <h2 className="tt-drawer-title">Parcel Order Slip</h2>
          <button
            type="button"
            className="tt-drawer-close"
            onClick={() => setDrawerOpen(false)}
          >
            Close
          </button>
        </div>

        <div className="tt-drawer-body">
          {slipItems.length === 0 ? (
            <div className="tt-drawer-empty">
              <p>Your order slip is currently empty.</p>
              <p>Select any one-of-one parcel from the Moranhat ledger to prepare a WhatsApp dispatch message.</p>
            </div>
          ) : (
            <ul className="tt-slip-list">
              {slipItems.map((item) => (
                <li key={item.id} className="tt-slip-item">
                  <img
                    src={item.image}
                    alt={item.alt}
                    width={64}
                    height={80}
                    className="tt-slip-thumb"
                  />
                  <div>
                    <span className="tt-slip-item-num">{item.parcelNumber}</span>
                    <span className="tt-slip-item-title">{item.title}</span>
                    <span className="tt-slip-item-meta">
                      Size {item.size}, {item.priceLabel}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="tt-slip-remove"
                    onClick={() => removeSlipItem(item.id)}
                    aria-label={`Remove ${item.title} from order slip`}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="tt-drawer-foot">
          <div className="tt-drawer-total">
            <span>Estimated Total</span>
            <strong>{formatInr(slipTotal)}</strong>
          </div>
          <p className="tt-drawer-policy">
            {TEA_TOWN_BRAND.paymentMethod}. {TEA_TOWN_BRAND.policyHeadline}.
          </p>

          <div className="tt-drawer-actions">
            <a
              href={buildWhatsAppUrl(primaryContact.whatsappBase, slipItems)}
              target="_blank"
              rel="noopener noreferrer"
              className="tt-btn-primary"
            >
              Send Order Slip via WhatsApp ({primaryContact.display})
            </a>
            <a
              href={buildWhatsAppUrl(secondaryContact.whatsappBase, slipItems)}
              target="_blank"
              rel="noopener noreferrer"
              className="tt-btn-secondary"
            >
              WhatsApp Alternate Desk ({secondaryContact.display})
            </a>
            <button
              type="button"
              className="tt-btn-secondary"
              onClick={handleCopySlip}
            >
              {copied ? 'Order Slip Copied' : 'Copy Order Slip Text'}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
