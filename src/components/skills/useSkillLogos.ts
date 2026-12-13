'use client';

import { useEffect, useState } from 'react';

type Logos = Record<string, string>;

// One request per page view, however many times the section mounts.
let pending: Promise<Logos> | null = null;
const loadLogos = () => {
  pending ??= fetch('/api/skill-logos')
    .then((res) => {
      if (!res.ok) throw new Error(`skill logos: ${res.status}`);
      return res.json() as Promise<Logos>;
    })
    .catch(() => {
      pending = null; // let a later mount try again
      return {};
    });
  return pending;
};

/**
 * The deck's logos, keyed by skill id, fetched after the page has loaded: the
 * home opens on the hero, far above the skills, so their SVG source (about
 * 110 KB) has no business in the first response. The fetch starts once the
 * browser is idle after load, or right away if `now` says the section is
 * already wanted (scrolled to, or focused into).
 */
export function useSkillLogos(now: boolean): Logos | null {
  const [logos, setLogos] = useState<Logos | null>(null);
  const [start, setStart] = useState(false);

  useEffect(() => {
    if (start) return;
    const go = () => setStart(true);
    // Safari has no requestIdleCallback; a short timeout stands in for it.
    const hasIdle = typeof window.requestIdleCallback === 'function';
    let handle: number | undefined;
    const schedule = () => {
      handle = hasIdle
        ? window.requestIdleCallback(go, { timeout: 2000 })
        : window.setTimeout(go, 200);
    };
    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });
    return () => {
      window.removeEventListener('load', schedule);
      if (handle === undefined) return;
      if (hasIdle) window.cancelIdleCallback(handle);
      else window.clearTimeout(handle);
    };
  }, [start]);

  useEffect(() => {
    if (!start && !now) return;
    let live = true;
    loadLogos().then((loaded) => {
      if (live) setLogos(loaded);
    });
    return () => {
      live = false;
    };
  }, [start, now]);

  return logos;
}
