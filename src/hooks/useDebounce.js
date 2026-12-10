import { useEffect, useState } from 'react';

/**
 * [Topic 12] Returns `value` only after it has stopped changing for `delay` ms.
 * Every keystroke re-runs the effect: the CLEANUP clears the previous timer,
 * so only the last timer survives. Used by the Shop page search box.
 */
export function useDebounce(value, delay = 350) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timerId = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timerId); // cleanup runs before the next effect and on unmount
  }, [value, delay]); // dependency array: re-run only when value or delay changes

  return debouncedValue;
}
