import { useEffect, useRef } from 'react';

/**
 * [Topic 12] Subscription + cleanup: listens to document events while `active` is true
 * and removes the listeners when it becomes false or the component unmounts.
 * [Topic 16] The latest handler is kept in a ref so the listener never needs re-binding.
 */
export function useClickOutside(ref, onOutside, active = true) {
  const handlerRef = useRef(onOutside);

  useEffect(() => {
    handlerRef.current = onOutside;
  });

  useEffect(() => {
    if (!active) return undefined;

    function handlePointerDown(event) {
      if (ref.current && !ref.current.contains(event.target)) handlerRef.current(event);
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') handlerRef.current(event);
    }

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [ref, active]);
}
