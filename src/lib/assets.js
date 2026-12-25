/** Resolve a public asset path against the Vite base (GitHub Pages sub-path). */
export function asset(path) {
  const base = import.meta.env.BASE_URL || '/'
  return base.replace(/\/$/, '') + '/' + String(path).replace(/^\//, '')
}
