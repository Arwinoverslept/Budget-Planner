/**
 * cn — tiny className combiner.
 * Joins truthy class strings so components can compose conditional Tailwind
 * classes without pulling in a dependency. e.g. cn('p-2', open && 'block').
 */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ')
}
