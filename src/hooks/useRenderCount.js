import { useEffect, useRef } from 'react';

/**
 * [Topic 16 + 21] Counts how many times a component has rendered and writes the number
 * directly into a DOM node (no state!).
 *
 *  - `renderCount` is a ref: changing ref.current does NOT trigger another render.
 *    (With useState, updating the counter would itself cause a render → infinite loop.)
 *  - The effect has NO dependency array, so it runs after EVERY render.
 *  - `badgeRef` gives us the real DOM <span>, so we can set its text directly.
 *
 * Note: in development, StrictMode intentionally renders twice on mount.
 */
export function useRenderCount() {
  const renderCount = useRef(0);
  const badgeRef = useRef(null);

  useEffect(() => {
    renderCount.current += 1;
    if (badgeRef.current) badgeRef.current.textContent = `renders: ${renderCount.current}`;
  });

  return badgeRef;
}
