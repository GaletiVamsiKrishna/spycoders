import { useEffect } from 'react';

/**
 * [Topic 10] Custom hook: keeps a CSS custom property on <html> equal to an element's
 * current height (e.g. --header-height), so pure CSS can size things around it:
 *   top-(--header-height)
 *
 * ResizeObserver is an external system, so it is set up in an effect and cleaned up on unmount.
 * Writing to the DOM (not React state) means resizing never causes a re-render.
 */
export function useHeightCssVar(ref, variableName) {
  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;

    const root = document.documentElement;
    const update = () => root.style.setProperty(variableName, `${element.offsetHeight}px`);

    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);

    return () => {
      observer.disconnect();
      root.style.removeProperty(variableName);
    };
  }, [ref, variableName]);
}
