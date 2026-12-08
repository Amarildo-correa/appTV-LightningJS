/**
 * `prefers-reduced-motion`: desliga as transições e as piscadas. O Chrome 52 não conhece
 * essa media query (devolve false), por isso a leitura é protegida.
 */
export const reduzido = (() => {
  try {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  } catch {
    return false
  }
})()
