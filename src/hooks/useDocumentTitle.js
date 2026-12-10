import { useEffect } from 'react';

/**
 * [Topic 12] Synchronises the browser tab title with React state.
 * Runs on mount and whenever `title` changes; restores the previous title on unmount.
 */
export function useDocumentTitle(title) {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = title ? `${title} | SpyCoders` : 'SpyCoders — Discover. Shop. Enjoy.';
    return () => {
      document.title = previousTitle;
    };
  }, [title]);
}
