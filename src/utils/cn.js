/**
 * Joins class names, skipping falsy values.
 * [Topic 5] Conditional classes: cn('btn', isActive && 'btn-active')
 */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}
