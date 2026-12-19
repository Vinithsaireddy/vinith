// Liquid Glass Tab Bar — faithful optical reproduction of @floodesign/liquid-glass-tab-bar (MIT)
// Reference: https://21st.dev/@floodesign/components/liquid-glass-tab-bar
// Single continuous damped-spring lens with aligned stationary pill refraction, curved notch
// cut-ins, masked blue chromatic corner fringe, and crisp elevated active icon + inline label.

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  type ComponentType,
} from "react";
import "./LiquidGlassTabBar.css";

export interface LiquidGlassTabItem {
  id: string;
  label: string;
  href: string;
  icon: ComponentType<{
    size?: number;
    strokeWidth?: number;
    "aria-hidden"?: boolean;
  }>;
}

interface LiquidGlassTabBarProps {
  items: readonly LiquidGlassTabItem[];
  activeId: string;
  onSelect: (id: string) => void;
  reducedMotion?: boolean;
}

// Spring constants extracted from floodesign/liquid-glass-tab-bar:
// damping ratio zeta = 0.53, natural frequency omega = 11.1 rad/s
// Equivalent continuous second-order ODE preserves live velocity on rapid retargeting.
const OMEGA = 11.1;
const ZETA = 0.53;
const STIFFNESS = OMEGA * OMEGA; // ~123.21 (or normalized crisp feel)
const DAMPING = 2 * ZETA * OMEGA; // ~11.77
const MAX_SUBSTEP = 1 / 120;

export function LiquidGlassTabBar({
  items,
  activeId,
  onSelect,
  reducedMotion = false,
}: LiquidGlassTabBarProps) {
  const navRef = useRef<HTMLElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const rimRef = useRef<HTMLDivElement>(null);
  const refrRef = useRef<HTMLDivElement>(null);
  const lcTopRef = useRef<HTMLDivElement>(null);
  const lcBotRef = useRef<HTMLDivElement>(null);
  const cutTopRef = useRef<HTMLDivElement>(null);
  const cutBotRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const reducedRef = useRef(reducedMotion);

  useEffect(() => {
    reducedRef.current = reducedMotion;
  }, [reducedMotion]);

  const stateRef = useRef({
    x: 0, // current lens left (relative to .lgt-nav)
    vx: 0,
    tx: 0, // target lens left
    lensW: 94,
    navW: 424,
    wingIn: 28,
    bandTIn: 17,
    bandBIn: 15,
    initialized: false,
    raf: 0,
    last: 0,
  });

  // Paint the moving lens, rim, stationary pill replica (counter-translated by -x),
  // inverse meniscus cutouts inside the wings, and lens-coordinate notch/fringe layers.
  const paint = useCallback((x: number, vx: number) => {
    const s = stateRef.current;
    const lens = lensRef.current;
    const rim = rimRef.current;
    const refr = refrRef.current;
    const lcTop = lcTopRef.current;
    const lcBot = lcBotRef.current;
    const cutTop = cutTopRef.current;
    const cutBot = cutBotRef.current;
    if (!lens || !rim || !refr || !lcTop || !lcBot) return;

    // Subtle velocity-coupled droplet stretch (max +6% width / -3% height)
    const speed = Math.min(Math.abs(vx), 900);
    const stretch = (speed / 900) * 0.06;
    const scaleX = 1 + stretch;
    const scaleY = 1 - stretch * 0.5;
    const lensTransform = `translate3d(${x.toFixed(2)}px, 0, 0) scale(${scaleX.toFixed(4)}, ${scaleY.toFixed(4)})`;

    lens.style.transform = lensTransform;
    rim.style.transform = lensTransform;

    // Keep the duplicated pill surface strictly aligned with the real stationary pill
    refr.style.width = `${s.navW.toFixed(2)}px`;
    refr.style.transform = `translate3d(${(-x).toFixed(2)}px, 0, 0)`;

    // Keep notch windows and blue fringes locked to the moving lens coordinates
    const lcTransform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
    lcTop.style.transform = lcTransform;
    lcBot.style.transform = lcTransform;

    // Align the transparent cutout inside .lgt-wing (which starts at wingIn)
    if (cutTop) {
      cutTop.style.transform = `translate3d(${(x + s.bandTIn - s.wingIn).toFixed(2)}px, 0, 0)`;
    }
    if (cutBot) {
      cutBot.style.transform = `translate3d(${(x + s.bandBIn - s.wingIn).toFixed(2)}px, 0, 0)`;
    }
  }, []);

  const tick = useCallback(
    function step(now: number) {
      const s = stateRef.current;
      let remaining = Math.min(0.05, Math.max(0.001, (now - s.last) / 1000));
      s.last = now;

      if (reducedRef.current) {
        s.x = s.tx;
        s.vx = 0;
        paint(s.x, 0);
        s.raf = 0;
        return;
      }

      while (remaining > 0) {
        const dt = Math.min(MAX_SUBSTEP, remaining);
        const ax = STIFFNESS * (s.tx - s.x) - DAMPING * s.vx;
        s.vx += ax * dt;
        s.x += s.vx * dt;
        remaining -= dt;
      }

      paint(s.x, s.vx);

      if (Math.abs(s.tx - s.x) < 0.08 && Math.abs(s.vx) < 0.1) {
        s.x = s.tx;
        s.vx = 0;
        paint(s.x, 0);
        s.raf = 0;
      } else {
        s.raf = requestAnimationFrame(step);
      }
    },
    [paint],
  );

  const measure = useCallback(
    (snap = false) => {
      const nav = navRef.current;
      const lens = lensRef.current;
      const rim = rimRef.current;
      const idx = Math.max(
        0,
        items.findIndex((item) => item.id === activeId),
      );
      const tab = tabRefs.current[idx];
      if (!nav || !lens || !rim || !tab) return;

      const navRect = nav.getBoundingClientRect();
      const tabRect = tab.getBoundingClientRect();
      const cs = getComputedStyle(nav);
      const s = stateRef.current;

      s.navW = navRect.width;
      s.wingIn = parseFloat(cs.getPropertyValue("--wing-in")) || 28;
      s.bandTIn = parseFloat(cs.getPropertyValue("--band-t-in")) || 17;
      s.bandBIn = parseFloat(cs.getPropertyValue("--band-b-in")) || 15;
      // Preserve floodesign's generous lens overhang around the active tab
      const lensW = Math.round(
        navRect.width < 380 ? tabRect.width + 18 : Math.min(tabRect.width + 26, 98),
      );
      s.lensW = lensW;
      nav.style.setProperty("--lens-w", `${lensW}px`);

      const tabCenter = tabRect.left - navRect.left + tabRect.width / 2;
      s.tx = tabCenter - lensW / 2;

      if (!s.initialized || snap || reducedRef.current) {
        s.x = s.tx;
        s.vx = 0;
        s.initialized = true;
        paint(s.x, 0);
        lens.dataset.ready = "true";
        rim.dataset.ready = "true";
        return;
      }

      if (!s.raf) {
        s.last = performance.now();
        s.raf = requestAnimationFrame(tick);
      }
    },
    [activeId, items, paint, tick],
  );

  const measureRef = useRef(measure);
  useEffect(() => {
    measureRef.current = measure;
  }, [measure]);

  useLayoutEffect(() => {
    measure(false);
  }, [measure]);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    let lastW = nav.getBoundingClientRect().width;
    const ro = new ResizeObserver((entries) => {
      const nextW = entries[0]?.contentRect.width ?? nav.getBoundingClientRect().width;
      // Ignore the initial observe notification & same-width re-fires so active springs never snap.
      if (Math.abs(nextW - lastW) > 0.5) {
        lastW = nextW;
        measureRef.current(true);
      }
    });
    ro.observe(nav);
    const onResize = () => {
      const nextW = nav.getBoundingClientRect().width;
      if (Math.abs(nextW - lastW) > 0.5) {
        lastW = nextW;
        measureRef.current(true);
      }
    };
    addEventListener("resize", onResize);
    return () => {
      ro.disconnect();
      removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => {
    const state = stateRef.current;
    return () => {
      cancelAnimationFrame(state.raf);
      state.raf = 0;
    };
  }, []);

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number,
  ) => {
    let nextIdx = -1;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % items.length;
    else if (e.key === "ArrowLeft")
      nextIdx = (idx - 1 + items.length) % items.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = items.length - 1;
    if (nextIdx >= 0) {
      e.preventDefault();
      tabRefs.current[nextIdx]?.focus();
      onSelect(items[nextIdx].id);
    }
  };

  return (
    <div className="lgt-dock" data-active-section={activeId}>
      <nav ref={navRef} className="lgt-nav" aria-label="Primary navigation">
        {/* A. Base near-black navigation capsule */}
        <div className="lgt-pill" aria-hidden="true" />

        {/* B. Independent moving liquid glass lens */}
        <div ref={lensRef} className="lgt-lens" aria-hidden="true">
          <div className="lgt-clip">
            {/* Transparent optical glass surface */}
            <div className="lgt-glass" />

            {/* Aligned stationary replica of the dark bar bending into the lens rim */}
            <div ref={refrRef} className="lgt-refr">
              <div className="lgt-wing t">
                <div ref={cutTopRef} className="lgt-cut t" />
              </div>
              <div className="lgt-wing b">
                <div ref={cutBotRef} className="lgt-cut b" />
              </div>
              <div className="lgt-body" />
              {/* Top notch window + directional blue chromatic fringe */}
              <div ref={lcTopRef} className="lgt-lc">
                <div className="lgt-band t" />
                <div className="lgt-fr t" />
              </div>
              {/* Bottom notch window + directional blue chromatic fringe */}
              <div ref={lcBotRef} className="lgt-lc">
                <div className="lgt-band b" />
                <div className="lgt-fr b" />
              </div>
            </div>

            {/* Soft masked side-edge glass refraction glow */}
            <div className="lgt-glow" />
          </div>
        </div>

        {/* C. Sharp navigation controls positioned above the optical lens */}
        <div className="lgt-items">
          {items.map((item, idx) => {
            const Icon = item.icon;
            const isActive = item.id === activeId;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                type="button"
                className="lgt-item"
                data-tab={item.id}
                aria-label={item.label}
                aria-current={isActive ? "location" : undefined}
                onClick={() => onSelect(item.id)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
              >
                <span className="lgt-ic">
                  <Icon size={22} strokeWidth={1.8} aria-hidden />
                </span>
                <span className="lgt-lbl" aria-hidden="true">
                  {item.label}
                </span>
                <span className="lgt-tooltip" aria-hidden="true">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* D. Crisp perimeter glass rim & specular highlights */}
        <div ref={rimRef} className="lgt-rim" aria-hidden="true" />
      </nav>
    </div>
  );
}
