import { useSyncExternalStore } from 'react';

/**
 * Whether a media query matches, kept live as the window resizes.
 *
 * The server can't see the screen, so it renders `serverValue` and hydration
 * picks up the real value right after. Pick the server value that matches
 * the most common or least costly layout for the caller.
 */
export function useMediaQuery(query: string, serverValue = false): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(query);
      media.addEventListener('change', onChange);
      return () => media.removeEventListener('change', onChange);
    },
    () => window.matchMedia(query).matches,
    () => serverValue
  );
}
