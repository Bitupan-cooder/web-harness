'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  COLLAGE_SHEET_INNER,
  HERO_ATHLETE_URL,
  MARQUEE_SHEET_INNER,
  type GenderFilter,
  type OvraProduct,
} from '@/data/ovraCatalog';
import { useStylingBag } from '@/hooks/useStylingBag';
import { StencilChars } from '@/lib/stencil';
import {
  EASE_MARQUEE_STRIP_FN,
  EASE_STRIP_FN,
  applyCellCrop,
  fadeInEl,
  getUnitPx,
  letterWipe,
  stripReveal,
} from '@/lib/animations';
import { OvraRunwaySection } from '@/components/OvraRunwaySection';
import { OvraShopSection } from '@/components/OvraShopSection';
import { OvraKitBuilder } from '@/components/OvraKitBuilder';
import {
  OvraAuthModal,
  OvraBagDrawer,
  OvraQuickViewModal,
  OvraVideoModal,
} from '@/components/OvraModals';

export function OvraStorefront() {
  const bag = useStylingBag();

  const [shopFilter, setShopFilter] = useState<GenderFilter>('all');
  const [bagOpen, setBagOpen] = useState(false);
  const [videoOpen, setVideoOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<OvraProduct | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');

  // Sheet URLs built per brief
  const collageSheetUrl = useMemo(
    () =>
      'https://images.higgs.ai/?default=1&output=webp&url=' +
      encodeURIComponent(COLLAGE_SHEET_INNER) +
      '&w=2048&q=85',
    []
  );
  const marqueeSheetUrl = useMemo(
    () =>
      'https://images.higgs.ai/?default=1&output=webp&url=' +
      encodeURIComponent(MARQUEE_SHEET_INNER) +
      '&w=1744&q=85',
    []
  );

  // Refs for Hero
  const navLeftRef = useRef<HTMLElement>(null);
  const navRightRef = useRef<HTMLElement>(null);
  const raysRef = useRef<SVGSVGElement>(null);
  const athleteRef = useRef<HTMLImageElement>(null);
  const h1Line1Ref = useRef<HTMLSpanElement>(null);
  const h1Line2Ref = useRef<HTMLSpanElement>(null);
  const ctasRef = useRef<HTMLDivElement>(null);
  const avatarsRef = useRef<HTMLDivElement>(null);
  const heroCopyRef = useRef<HTMLParagraphElement>(null);
  const videoCardRef = useRef<HTMLButtonElement>(null);
  const avatar1Ref = useRef<HTMLDivElement>(null);
  const avatar2Ref = useRef<HTMLDivElement>(null);
  const avatar3Ref = useRef<HTMLDivElement>(null);

  // Refs for Collage
  const collageSectionRef = useRef<HTMLElement>(null);
  const collageLeftRef = useRef<HTMLDivElement>(null);
  const collageRightRef = useRef<HTMLDivElement>(null);
  const collageCentrePhotoRef = useRef<HTMLDivElement>(null);
  const collageWordRef = useRef<HTMLDivElement>(null);
  const collagePTrRef = useRef<HTMLParagraphElement>(null);
  const collagePBlRef = useRef<HTMLParagraphElement>(null);

  // Refs for Marquee
  const marqueeSectionRef = useRef<HTMLElement>(null);
  const marqueeRow1Ref = useRef<HTMLDivElement>(null);
  const marqueeRow2Ref = useRef<HTMLDivElement>(null);
  const marqueeLookRefs = useRef<Array<HTMLDivElement | null>>([]);
  const levelTagRef = useRef<HTMLSpanElement>(null);
  const marqueeTitle1Ref = useRef<HTMLSpanElement>(null);
  const marqueeTitle2Ref = useRef<HTMLSpanElement>(null);

  // Ref for Parallax Tech image
  const parallaxImgRef = useRef<HTMLImageElement>(null);

  // Smooth scroll target ref so programmatic scrolls stay in sync
  const smoothTargetRef = useRef<number>(0);

  const scrollToId = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    smoothTargetRef.current = top;
    window.scrollTo({ top, behavior: 'smooth' });
  }, []);

  const handleNavFilter = useCallback(
    (filter: GenderFilter) => {
      setShopFilter(filter);
      scrollToId('shop-section');
    },
    [scrollToId]
  );

  // 1. Crop logic & outlined WORKOUT word letter-spacing on load and resize
  const updateCropsAndWord = useCallback(() => {
    const u = getUnitPx();
    const isPhone = window.innerWidth <= 820;

    // Collage crops (2048 x 2048)
    applyCellCrop(collageCentrePhotoRef.current, 2048, 2048, 29, 28, 982, 982, 0.5, 0.2);
    applyCellCrop(collageLeftRef.current, 2048, 2048, 1036, 28, 982, 982, 0.5, 0.3);
    applyCellCrop(collageRightRef.current, 2048, 2048, 29, 1036, 982, 982, 0.5, 0.45);
    applyCellCrop(videoCardRef.current, 2048, 2048, 1036, 1036, 982, 983, 0.5, 0.62);
    applyCellCrop(avatar1Ref.current, 2048, 2048, 1452, 1186, 130, 130, 0.5, 0.5);
    applyCellCrop(avatar3Ref.current, 2048, 2048, 1690, 1150, 135, 135, 0.5, 0.5);

    // Marquee crops (1744 x 2336)
    applyCellCrop(marqueeLookRefs.current[0] || null, 1744, 2336, 0, 0, 866, 1159, 0.5, 1);
    applyCellCrop(marqueeLookRefs.current[1] || null, 1744, 2336, 878, 0, 866, 1159, 0.5, 1);
    applyCellCrop(marqueeLookRefs.current[2] || null, 1744, 2336, 0, 1172, 866, 1164, 0.5, 1);
    applyCellCrop(marqueeLookRefs.current[3] || null, 1744, 2336, 878, 1172, 866, 1164, 0.5, 1);

    // Outlined WORKOUT word spanning exactly 1384u (or 370u on phone)
    const wordEl = collageWordRef.current;
    if (wordEl) {
      wordEl.style.letterSpacing = '0px';
      const naturalW = wordEl.getBoundingClientRect().width;
      const targetW = (isPhone ? 370 : 1384) * u;
      if (naturalW > 0) {
        const spacing = (targetW - naturalW) / 6;
        wordEl.style.letterSpacing = `${spacing.toFixed(2)}px`;
      }
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.add('js');
    updateCropsAndWord();
    window.addEventListener('resize', updateCropsAndWord);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(updateCropsAndWord);
    }
    return () => window.removeEventListener('resize', updateCropsAndWord);
  }, [updateCropsAndWord]);

  // 2. Hero Load Timeline + 6s Failsafe
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const showAllImmediate = () => {
      document
        .querySelectorAll<HTMLElement>('.ovra-hidden-until-anim')
        .forEach((el) => {
          el.style.opacity = '1';
        });
      document.querySelectorAll<HTMLElement>('.ovra-wipe-char').forEach((el) => {
        el.style.opacity = '1';
        el.style.clipPath = 'inset(0 0 0 0)';
      });
      if (athleteRef.current) {
        athleteRef.current.style.transform = 'translateY(0)';
        athleteRef.current.style.opacity = '1';
      }
    };

    if (reduced) {
      showAllImmediate();
      return;
    }

    const failsafeId = window.setTimeout(showAllImmediate, 6000);
    let cancelled = false;
    const timers: number[] = [];
    let cancelStrip: (() => void) | null = null;

    const runHeroTimeline = () => {
      if (cancelled) return;
      window.clearTimeout(failsafeId);

      const u = getUnitPx();
      const isPhone = window.innerWidth <= 820;
      const startY = (isPhone ? -150 : -236) * u;
      const pitch = (isPhone ? 50 : 83) * u;
      const phase = (isPhone ? 90 : 98) * u;

      // 0ms: Navs fade in (550ms)
      fadeInEl(navLeftRef.current, 550, 0);
      fadeInEl(navRightRef.current, 550, 0);

      // 0ms: Athlete strip reveal (650ms) held at startY
      if (athleteRef.current) {
        athleteRef.current.style.transform = `translateY(${startY.toFixed(1)}px)`;
        cancelStrip = stripReveal(athleteRef.current, 650, pitch, phase, EASE_STRIP_FN);
      }

      // 1020ms: Athlete slides from startY to 0 (620ms)
      timers.push(
        window.setTimeout(() => {
          if (cancelled || !athleteRef.current) return;
          athleteRef.current.animate(
            [
              { transform: `translateY(${startY.toFixed(1)}px)` },
              { transform: 'translateY(0px)' },
            ],
            {
              duration: 620,
              easing: 'cubic-bezier(0.3, 0, 0.15, 1)',
              fill: 'both',
            }
          );
        }, 1020)
      );

      // 1100ms: Rays fade in (600ms)
      fadeInEl(raysRef.current as unknown as HTMLElement, 600, 1100);
      // 1130ms: Video card fade in (550ms)
      fadeInEl(videoCardRef.current, 550, 1130);
      // 1240ms: Avatars & body copy fade in (350ms)
      fadeInEl(avatarsRef.current, 350, 1240);
      fadeInEl(heroCopyRef.current, 350, 1240);
      // 1370ms: CTA pills fade in (500ms)
      fadeInEl(ctasRef.current, 500, 1370);

      // 1540ms: Headline line 1 wipe (18ms step)
      const line1Spans = Array.from(
        h1Line1Ref.current?.querySelectorAll<HTMLElement>('.ovra-wipe-char') || []
      );
      letterWipe(line1Spans, 1540, 18);

      // 1570ms: Headline line 2 wipe (40ms step)
      const line2Spans = Array.from(
        h1Line2Ref.current?.querySelectorAll<HTMLElement>('.ovra-wipe-char') || []
      );
      letterWipe(line2Spans, 1570, 40);

      // Line 2 end + 150ms: hide letters of WORKOUT! from end back to "WOR" at 45ms, hold 450ms, show at 50ms
      const line2End = 1570 + Math.max(0, line2Spans.length - 1) * 40 + 110;
      const workoutStartIdx = 6; // "EVERY " is 6 chars -> "WORKOUT!" starts at index 6
      const backspaceTargets = line2Spans.slice(workoutStartIdx + 3); // "KOUT!"

      timers.push(
        window.setTimeout(() => {
          if (cancelled) return;
          backspaceTargets
            .slice()
            .reverse()
            .forEach((span, idx) => {
              timers.push(
                window.setTimeout(() => {
                  span.style.visibility = 'hidden';
                }, idx * 45)
              );
            });

          const retypeStart = backspaceTargets.length * 45 + 450;
          timers.push(
            window.setTimeout(() => {
              backspaceTargets.forEach((span, idx) => {
                timers.push(
                  window.setTimeout(() => {
                    span.style.visibility = 'visible';
                  }, idx * 50)
                );
              });
            }, retypeStart)
          );
        }, line2End + 150)
      );
    };

    const waitFonts =
      document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    const waitImg = new Promise<void>((resolve) => {
      const img = athleteRef.current;
      if (!img) return resolve();
      if (img.complete && img.naturalWidth > 0) return resolve();
      const timeout = window.setTimeout(resolve, 4000);
      const done = () => {
        window.clearTimeout(timeout);
        resolve();
      };
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
    });

    Promise.all([waitFonts, waitImg]).then(() => {
      if (!cancelled) runHeroTimeline();
    });

    return () => {
      cancelled = true;
      window.clearTimeout(failsafeId);
      timers.forEach((t) => window.clearTimeout(t));
      if (cancelStrip) cancelStrip();
    };
  }, []);

  // 3. Smooth wheel scroll + Collage/Marquee triggers + Marquee Row Drift & Look Cycle + Parallax
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    smoothTargetRef.current = window.scrollY;
    let currentScroll = window.scrollY;
    let wheelActive = false;

    const onWheel = (e: WheelEvent) => {
      if (reduced || e.ctrlKey || bagOpen || videoOpen || authOpen || quickViewProduct) return;
      e.preventDefault();
      let dy = e.deltaY;
      if (e.deltaMode === 1) dy *= 40;
      else if (e.deltaMode === 2) dy *= window.innerHeight;

      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      smoothTargetRef.current = Math.max(
        0,
        Math.min(maxScroll, smoothTargetRef.current + dy)
      );
      wheelActive = true;
    };

    const onNativeScroll = () => {
      if (!wheelActive) {
        smoothTargetRef.current = window.scrollY;
        currentScroll = window.scrollY;
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('scroll', onNativeScroll, { passive: true });

    let collageTriggered = false;
    let marqueeTriggered = false;
    let marqueeDrifting = false;
    let driftPx = 0;
    let currentLookIdx = 0;
    let lastLookSwap = 0;
    let zCounter = 5;

    const triggerCollage = () => {
      if (collageTriggered) return;
      collageTriggered = true;
      const u = getUnitPx();
      stripReveal(collageCentrePhotoRef.current, 470, 40 * u, 0, EASE_STRIP_FN);
      const curve = 'cubic-bezier(0.45, 0, 0.35, 1)';
      fadeInEl(collageLeftRef.current, 500, 0, curve);
      fadeInEl(collageRightRef.current, 500, 0, curve);
      fadeInEl(collageWordRef.current, 500, 0, curve);
      fadeInEl(collagePTrRef.current, 500, 0, curve);
      fadeInEl(collagePBlRef.current, 500, 0, curve);
    };

    const triggerMarquee = (now: number) => {
      if (marqueeTriggered) return;
      marqueeTriggered = true;
      fadeInEl(levelTagRef.current, 150, 0);

      const t1 = Array.from(
        marqueeTitle1Ref.current?.querySelectorAll<HTMLElement>('.ovra-wipe-char') || []
      );
      const t2 = Array.from(
        marqueeTitle2Ref.current?.querySelectorAll<HTMLElement>('.ovra-wipe-char') || []
      );
      letterWipe(t1, 150, 18);
      letterWipe(t2, 180, 40);

      const t2End = 180 + Math.max(0, t2.length - 1) * 40 + 110;
      window.setTimeout(() => {
        marqueeDrifting = true;
        lastLookSwap = performance.now();
      }, t2End + 400);
      void now;
    };

    if (reduced) {
      triggerCollage();
      triggerMarquee(performance.now());
    }

    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(64, now - lastTime);
      lastTime = now;
      const u = getUnitPx();
      const vh = window.innerHeight;

      // Smooth wheel glide
      if (wheelActive) {
        const alpha = 1 - Math.pow(0.9, dt / 16.67);
        currentScroll += (smoothTargetRef.current - currentScroll) * alpha;
        if (Math.abs(smoothTargetRef.current - currentScroll) <= 0.5) {
          currentScroll = smoothTargetRef.current;
          wheelActive = false;
        }
        window.scrollTo(0, currentScroll);
      }

      // Collage trigger & subtle parallax
      if (collageSectionRef.current) {
        const rect = collageSectionRef.current.getBoundingClientRect();
        if (
          !collageTriggered &&
          ((rect.top < vh * 0.18 && rect.bottom > vh * 0.3) ||
            (rect.top >= 0 && rect.bottom <= vh))
        ) {
          triggerCollage();
        }
        if (!reduced) {
          const progress = Math.max(-1, Math.min(1, (vh * 0.5 - (rect.top + rect.height * 0.5)) / vh));
          if (collageLeftRef.current) {
            collageLeftRef.current.style.transform = `translate3d(0, ${(progress * -26 * u).toFixed(1)}px, 0)`;
          }
          if (collageRightRef.current) {
            collageRightRef.current.style.transform = `translate3d(0, ${(progress * 28 * u).toFixed(1)}px, 0)`;
          }
          if (collageWordRef.current) {
            collageWordRef.current.style.transform = `translate3d(0, ${(progress * 14 * u).toFixed(1)}px, 0)`;
          }
        }
      }

      // Marquee trigger, rows scroll + drift, and 1.27s look swap
      if (marqueeSectionRef.current) {
        const rect = marqueeSectionRef.current.getBoundingClientRect();
        if (
          !marqueeTriggered &&
          ((rect.top < vh * 0.15 && rect.bottom > vh * 0.4) ||
            (rect.top >= 0 && rect.bottom <= vh))
        ) {
          triggerMarquee(now);
        }

        if (marqueeDrifting && !reduced) {
          driftPx += 0.05 * u * dt;
        }

        const r1 = marqueeRow1Ref.current;
        const r2 = marqueeRow2Ref.current;
        if (r1 && r2) {
          const d = -rect.top * 0.45 + driftPx;
          const w1 = r1.scrollWidth / 6;
          const w2 = r2.scrollWidth / 6;
          const o = -6 * u;
          if (w1 > 0) {
            const m1 = ((d % w1) + w1) % w1;
            r1.style.transform = `translate3d(${(m1 - w1 + o).toFixed(1)}px, 0, 0)`;
          }
          if (w2 > 0) {
            const m2 = ((d % w2) + w2) % w2;
            r2.style.transform = `translate3d(${(o - m2).toFixed(1)}px, 0, 0)`;
          }
        }

        if (marqueeDrifting && !reduced && now - lastLookSwap >= 1270) {
          lastLookSwap = now;
          const prevIdx = currentLookIdx;
          const nextIdx = (currentLookIdx + 1) % 4;
          currentLookIdx = nextIdx;
          const prevEl = marqueeLookRefs.current[prevIdx];
          const nextEl = marqueeLookRefs.current[nextIdx];
          if (nextEl) {
            zCounter += 1;
            nextEl.style.zIndex = String(zCounter);
            nextEl.style.opacity = '1';
            stripReveal(nextEl, 200, 34 * u, 0, EASE_MARQUEE_STRIP_FN);
            window.setTimeout(() => {
              if (prevEl && prevEl !== nextEl) {
                prevEl.style.opacity = '0';
              }
            }, 210);
          }
        }
      }

      // Parallax Tech Image
      if (parallaxImgRef.current && !reduced) {
        const rect = parallaxImgRef.current.getBoundingClientRect();
        const progress = Math.max(-1, Math.min(1, (vh * 0.5 - (rect.top + rect.height * 0.5)) / vh));
        parallaxImgRef.current.style.transform = `translate3d(0, ${(progress * -32).toFixed(1)}px, 0) scale(1.03)`;
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', onNativeScroll);
    };
  }, [bagOpen, videoOpen, authOpen, quickViewProduct]);

  return (
    <>
      <main>
        {/* =====================================================
            SECTION 1: HERO
           ===================================================== */}
        <section className="ovra-section ovra-section--hero" aria-label="OVRA Every Workout Hero">
          <div className="ovra-panel ovra-panel--hero">
            {/* Notch */}
            <svg
              className="ovra-notch"
              viewBox="0 0 560 61"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                fill="var(--bezel)"
                d="M0 0 C34 0 46 6 60 22 L78 44 C88 56 98 61 116 61 L444 61 C462 61 472 56 482 44 L500 22 C514 6 526 0 560 0 Z"
              />
            </svg>

            <a
              href="#top"
              className="ovra-logo"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              OVRA
            </a>

            {/* Left Nav */}
            <nav ref={navLeftRef} className="ovra-nav-left ovra-hidden-until-anim" aria-label="Primary navigation">
              <button type="button" className="ovra-nav-link" onClick={() => handleNavFilter('all')}>
                SHOP
              </button>
              <button type="button" className="ovra-nav-link" onClick={() => handleNavFilter('men')}>
                MEN
              </button>
              <button type="button" className="ovra-nav-link" onClick={() => handleNavFilter('women')}>
                WOMEN
              </button>
              <button type="button" className="ovra-nav-link" onClick={() => handleNavFilter('trending')}>
                TRENDING
              </button>
            </nav>

            {/* Right Nav */}
            <nav ref={navRightRef} className="ovra-nav-right ovra-hidden-until-anim" aria-label="Secondary navigation">
              <button type="button" className="ovra-nav-link" onClick={() => handleNavFilter('seasonal')}>
                SEASONAL
              </button>
              <button type="button" className="ovra-nav-link" onClick={() => handleNavFilter('accessories')}>
                ACCESSORIES
              </button>
              <button
                type="button"
                className="ovra-signin-pill"
                onClick={() => setAuthOpen(true)}
              >
                {'SIGN  IN / UP'}
              </button>
              <button
                type="button"
                className="ovra-lock-btn"
                aria-label={`Open shopping bag (${bag.totalCount} items)`}
                onClick={() => setBagOpen(true)}
              >
                <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <rect
                    x="3"
                    y="7"
                    width="10"
                    height="7.5"
                    rx="2"
                    stroke="#ffffff"
                    strokeWidth="1.4"
                  />
                  <path
                    d="M5.2 7V5a2.8 2.8 0 0 1 5.6 0v2"
                    stroke="#ffffff"
                    strokeWidth="1.4"
                  />
                  <circle cx="8" cy="10.8" r="0.9" fill="#ffffff" />
                </svg>
                {bag.totalCount > 0 && (
                  <span className="ovra-bag-badge">{bag.totalCount}</span>
                )}
              </button>
            </nav>

            {/* Six Faint Rays */}
            <svg
              ref={raysRef}
              className="ovra-rays ovra-hidden-until-anim"
              viewBox="0 0 1408 924"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <g stroke="#ffffff" strokeOpacity="0.75" strokeWidth="1.1">
                <line x1="704" y1="610" x2="0" y2="300" vectorEffect="non-scaling-stroke" />
                <line x1="704" y1="610" x2="0" y2="470" vectorEffect="non-scaling-stroke" />
                <line x1="704" y1="610" x2="90" y2="924" vectorEffect="non-scaling-stroke" />
                <line x1="704" y1="610" x2="1408" y2="300" vectorEffect="non-scaling-stroke" />
                <line x1="704" y1="610" x2="1408" y2="470" vectorEffect="non-scaling-stroke" />
                <line x1="704" y1="610" x2="1318" y2="924" vectorEffect="non-scaling-stroke" />
              </g>
            </svg>

            {/* Athlete Cut-out */}
            <div className="ovra-athlete-wrap">
              <img
                ref={athleteRef}
                src={HERO_ATHLETE_URL}
                alt="OVRA athlete wearing oversized orchid ribbed knit full-zip and clear wraparound sport glasses"
                className="ovra-athlete-img"
              />
            </div>

            {/* Two-Line Stencil Headline */}
            <h1 className="ovra-hero-h1">
              <span ref={h1Line1Ref} className="ovra-h1-line">
                <StencilChars text="GEAR UP EVERY SEASON" wipeable />
              </span>
              <span ref={h1Line2Ref} className="ovra-h1-line">
                <StencilChars text="EVERY " wipeable />
                <span className="ovra-stencil-inline">
                  <StencilChars text="WORKOUT!" stencil wipeable />
                </span>
              </span>
            </h1>

            {/* CTAs */}
            <div ref={ctasRef} className="ovra-ctas ovra-hidden-until-anim">
              <button
                type="button"
                className="ovra-cta-pill ovra-cta-pill--dark"
                onClick={() => scrollToId('shop-section')}
              >
                SHOP NOW
              </button>
              <button
                type="button"
                className="ovra-cta-pill ovra-cta-pill--light"
                onClick={() => scrollToId('runway-section')}
              >
                EXPLORE ALL
              </button>
            </div>

            {/* Avatars */}
            <div ref={avatarsRef} className="ovra-avatars ovra-hidden-until-anim">
              <div
                ref={avatar1Ref}
                className="ovra-avatar"
                style={{ backgroundImage: `url(${collageSheetUrl})` }}
              />
              <div
                ref={avatar2Ref}
                className="ovra-avatar"
                style={{
                  backgroundImage: `url(${HERO_ATHLETE_URL})`,
                  backgroundSize: '230%',
                  backgroundPosition: '50% 13%',
                  backgroundRepeat: 'no-repeat',
                }}
              />
              <div
                ref={avatar3Ref}
                className="ovra-avatar"
                style={{ backgroundImage: `url(${collageSheetUrl})` }}
              />
            </div>

            {/* Hero Body Copy */}
            <p ref={heroCopyRef} className="ovra-hero-copy ovra-hidden-until-anim">
              Soft knit layers that move with every single rep. Our orchid winter drop keeps you warm on dark runs and late gym sessions.
            </p>

            {/* Video Card */}
            <button
              ref={videoCardRef}
              type="button"
              className="ovra-video-card ovra-hidden-until-anim"
              style={{ backgroundImage: `url(${collageSheetUrl})` }}
              aria-label="Play Orchid Winter Drop lookbook preview"
              onClick={() => setVideoOpen(true)}
            >
              <span className="ovra-play-btn" aria-hidden="true">
                <svg viewBox="0 0 12 14" fill="#ffffff">
                  <path d="M0 0 12 7 0 14Z" />
                </svg>
              </span>
            </button>
          </div>
        </section>

        {/* =====================================================
            SECTION 2: WORKOUT PHOTO COLLAGE
           ===================================================== */}
        <section
          ref={collageSectionRef}
          className="ovra-section ovra-section--collage"
          aria-label="Workout Photo Collage"
        >
          <div className="ovra-panel ovra-panel--collage">
            <div className="ovra-collage-frame">
              <div
                ref={collageLeftRef}
                className="ovra-collage-card ovra-collage-card--left ovra-hidden-until-anim"
                style={{ backgroundImage: `url(${collageSheetUrl})` }}
                aria-label="Lilac fleece half-zip and joggers"
              />

              <div
                ref={collageWordRef}
                className="ovra-collage-word ovra-hidden-until-anim"
                aria-hidden="true"
              >
                WORKOUT
              </div>

              <div
                ref={collageRightRef}
                className="ovra-collage-card ovra-collage-card--right ovra-hidden-until-anim"
                style={{ backgroundImage: `url(${collageSheetUrl})` }}
                aria-label="Plum fleece sleeves with lilac fingerless gloves"
              />

              <div className="ovra-collage-card ovra-collage-card--centre">
                <div
                  ref={collageCentrePhotoRef}
                  className="ovra-collage-centre-photo"
                  style={{ backgroundImage: `url(${collageSheetUrl})` }}
                />
              </div>

              <p
                ref={collagePTrRef}
                className="ovra-collage-p ovra-collage-p--tr ovra-hidden-until-anim"
              >
                Warm hands, loose shoulders. Our knit half-zips hold heat without extra bulk, so you stay quick through the coldest sessions
              </p>

              <p
                ref={collagePBlRef}
                className="ovra-collage-p ovra-collage-p--bl ovra-hidden-until-anim"
              >
                Brushed fleece for every body—made for icy mornings and warm evenings.
              </p>
            </div>
          </div>
        </section>

        {/* =====================================================
            SECTION 3: FRESH FITS MARQUEE
           ===================================================== */}
        <section
          ref={marqueeSectionRef}
          className="ovra-section ovra-section--marquee"
          aria-label="Fresh Fits Lookbook Marquee"
        >
          <div className="ovra-panel ovra-panel--marquee">
            <div ref={marqueeRow1Ref} className="ovra-marquee-row ovra-marquee-row--1" aria-hidden="true">
              {Array.from({ length: 6 }).map((_, i) => (
                <React.Fragment key={`r1-${i}`}>
                  <StencilChars text="FRESH FITS FOR" stencil />
                  <span className="ovra-space"> </span>
                </React.Fragment>
              ))}
            </div>

            <div ref={marqueeRow2Ref} className="ovra-marquee-row ovra-marquee-row--2" aria-hidden="true">
              {Array.from({ length: 6 }).map((_, i) => (
                <React.Fragment key={`r2-${i}`}>
                  <StencilChars text="YOUR NEXT WORKOUT" stencil />
                  <span className="ovra-space"> </span>
                </React.Fragment>
              ))}
            </div>

            <div className="ovra-marquee-card">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={`ml-${idx}`}
                  ref={(el) => {
                    marqueeLookRefs.current[idx] = el;
                  }}
                  className="ovra-marquee-look"
                  style={{
                    backgroundImage: `url(${marqueeSheetUrl})`,
                    opacity: idx === 0 ? 1 : 0,
                    zIndex: idx === 0 ? 2 : 1,
                  }}
                />
              ))}

              <div className="ovra-marquee-arch" aria-hidden="true" />

              <div className="ovra-marquee-head">
                <span ref={levelTagRef} className="ovra-level-tag ovra-hidden-until-anim">
                  LEVEL UP
                </span>
                <h2 className="ovra-marquee-title">
                  <span ref={marqueeTitle1Ref} className="ovra-marquee-title-line">
                    <StencilChars text="WITH THE LATEST IN" wipeable />
                  </span>
                  <span ref={marqueeTitle2Ref} className="ovra-marquee-title-line">
                    <span className="ovra-marquee-title-stencil">
                      <StencilChars text="WORKOUT" stencil wipeable />
                    </span>
                    <StencilChars text=" WEAR" wipeable />
                  </span>
                </h2>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================
            SECTION 4: MIXED 3D RUNWAY ("TRY THE LOOK")
           ===================================================== */}
        <OvraRunwaySection
          onAddPiece={(id, size) => bag.add(id, size)}
          onAddBundle={(entries, msg) => bag.addMany(entries, msg)}
        />

        {/* =====================================================
            SECTION 5: FULL E-COMMERCE SHOP GRID
           ===================================================== */}
        <OvraShopSection
          activeFilter={shopFilter}
          onChangeFilter={setShopFilter}
          onAddToBag={(id, size) => bag.add(id, size)}
          onQuickView={(product) => setQuickViewProduct(product)}
        />

        {/* =====================================================
            SECTION 5B: INTERACTIVE WINTER KIT BUILDER (REACT BITS)
           ===================================================== */}
        <OvraKitBuilder
          onAddBundle={(entries, msg) => bag.addMany(entries, msg)}
          onQuickView={(product) => setQuickViewProduct(product)}
        />

        {/* =====================================================
            SECTION 6: PARALLAX EDITORIAL TECH SPLIT
           ===================================================== */}
        <section className="ovra-ecom-section" aria-label="OVRA Fabric Engineering">
          <div className="ovra-ecom-panel">
            <div className="ovra-parallax-split">
              <div>
                <span className="ovra-eyebrow">KNITWEAR ENGINEERING</span>
                <h2 className="ovra-h2">BUILT FOR COLD SESSIONS.</h2>
                <p className="ovra-h2-sub" style={{ maxWidth: 500 }}>
                  Every OVRA garment pairs breathable merino-nylon rib architecture with double-brushed thermal loft—holding core warmth on outdoor intervals without weighing down your stride.
                </p>

                <div className="ovra-tech-cards">
                  <div className="ovra-tech-card">
                    <h4>420gsm Rib Knit</h4>
                    <p>High-recovery 4-way stretch yarns retain funnel-collar structure wash after wash.</p>
                  </div>
                  <div className="ovra-tech-card">
                    <h4>340gsm Thermal Loft</h4>
                    <p>Wind-resistant outer face with moisture-wicking brushed fleece interior.</p>
                  </div>
                  <div className="ovra-tech-card">
                    <h4>Articulated Shoulders</h4>
                    <p>Zero-restriction gussets engineered for overhead lifts and sprint mechanics.</p>
                  </div>
                  <div className="ovra-tech-card">
                    <h4>Winter Drop Palette</h4>
                    <p>Custom piece-dyed Misty Orchid, Pale Lilac, and Deep Plum tonal finishes.</p>
                  </div>
                </div>
              </div>

              <div className="ovra-parallax-visual">
                <img
                  ref={parallaxImgRef}
                  src="/images/orchid-knit-zip.jpg"
                  alt="Orchid Ribbed Funnel Full-Zip close-up"
                  className="ovra-parallax-img"
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* =====================================================
          FOOTER
         ===================================================== */}
      <footer className="ovra-footer">
        <div className="ovra-footer-panel">
          <div>
            <div className="ovra-footer-brand">OVRA</div>
            <p style={{ margin: '8px 0 0', fontSize: 13, opacity: 0.78 }}>
              Every Workout · Orchid Winter Drop · Free Express Shipping over $200
            </p>
          </div>

          <form
            className="ovra-newsletter"
            onSubmit={(e) => {
              e.preventDefault();
              if (!newsletterEmail.trim()) return;
              bag.showStatus(`Subscribed ${newsletterEmail.trim()} to OVRA drops`);
              setNewsletterEmail('');
            }}
          >
            <input
              type="email"
              required
              placeholder="Enter email for early drop access"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              aria-label="Email for newsletter"
            />
            <button type="submit">JOIN DROP</button>
          </form>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <OvraBagDrawer
        open={bagOpen}
        items={bag.items}
        subtotal={bag.subtotal}
        onClose={() => setBagOpen(false)}
        onUpdateQty={bag.updateQty}
        onRemove={bag.remove}
        onClear={bag.clearBag}
        onNotify={bag.showStatus}
      />

      <OvraQuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToBag={(id, size) => bag.add(id, size)}
      />

      <OvraVideoModal open={videoOpen} onClose={() => setVideoOpen(false)} />

      <OvraAuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={(email) => bag.showStatus(`Signed in as ${email}`)}
      />

      {/* Live Toast */}
      <div
        className={`ovra-toast ${bag.statusVisible ? 'is-visible' : ''}`}
        role="status"
        aria-live="polite"
      >
        {bag.statusMessage}
      </div>
    </>
  );
}
