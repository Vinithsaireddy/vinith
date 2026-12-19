import { useCallback, useEffect, useRef, useState } from "react";

export function useActiveSection(
  sectionIds: readonly string[],
  defaultId = sectionIds[0] ?? "home",
) {
  const [activeId, setActiveId] = useState<string>(() => {
    const hash = location.hash.slice(1);
    return sectionIds.includes(hash) ? hash : defaultId;
  });
  const lockRef = useRef<{ id: string; until: number } | null>(null);

  const lockActive = useCallback((id: string, durationMs = 900) => {
    setActiveId(id);
    lockRef.current = { id, until: performance.now() + durationMs };
  }, []);

  useEffect(() => {
    const onHash = () => {
      const hash = location.hash.slice(1);
      if (sectionIds.includes(hash)) lockActive(hash, 800);
    };
    addEventListener("hashchange", onHash);
    addEventListener("popstate", onHash);
    return () => {
      removeEventListener("hashchange", onHash);
      removeEventListener("popstate", onHash);
    };
  }, [sectionIds, lockActive]);

  useEffect(() => {
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (!elements.length) return;

    const ratios = new Map<string, number>();

    const pickBest = () => {
      const lock = lockRef.current;
      if (lock && performance.now() < lock.until) return;
      lockRef.current = null;

      // At very top or bottom of page, pin first/last section reliably.
      if (scrollY < 100) {
        setActiveId(sectionIds[0]);
        return;
      }
      if (
        innerHeight + scrollY >=
        document.documentElement.scrollHeight - 48
      ) {
        setActiveId(sectionIds[sectionIds.length - 1]);
        return;
      }

      let bestId: string | null = null;
      let bestScore = -1;
      for (const el of elements) {
        const rect = el.getBoundingClientRect();
        const visibleHeight = Math.max(
          0,
          Math.min(rect.bottom, innerHeight * 0.72) -
            Math.max(rect.top, innerHeight * 0.14),
        );
        const ratio = ratios.get(el.id) ?? 0;
        const score = visibleHeight + ratio * 180;
        if (score > bestScore && (visibleHeight > 0 || ratio > 0)) {
          bestScore = score;
          bestId = el.id;
        }
      }
      if (bestId) setActiveId(bestId);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          ratios.set(entry.target.id, entry.intersectionRatio);
        }
        pickBest();
      },
      {
        rootMargin: "-14% 0px -28% 0px",
        threshold: [0, 0.1, 0.25, 0.45, 0.65, 0.85, 1],
      },
    );

    elements.forEach((el) => observer.observe(el));

    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        pickBest();
      });
    };
    addEventListener("scroll", onScroll, { passive: true });
    pickBest();

    return () => {
      observer.disconnect();
      removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [sectionIds]);

  return { activeId, lockActive };
}
