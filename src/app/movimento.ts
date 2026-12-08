/** Até quantos núcleos lógicos o aparelho conta como fraco e anda sem animação. */
const NUCLEOS_APARELHO_FRACO = 2

/** `prefers-reduced-motion`. O Chrome 52 não conhece essa media query (devolve false), por isso a leitura é protegida. */
const pedeMenosMovimento = (): boolean => {
  try {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  } catch {
    return false
  }
}

/** Aparelho fraco pelo número de núcleos. Sem a informação, não reduz. */
const aparelhoFraco = (): boolean => {
  const nucleos = navigator.hardwareConcurrency
  return nucleos > 0 && nucleos <= NUCLEOS_APARELHO_FRACO
}

/**
 * Movimento reduzido: desliga as transições e as piscadas (os passos mudam de uma vez, como no
 * YouTube na TV). Vale com `prefers-reduced-motion` ou em aparelho com 2 núcleos ou menos.
 */
export const reduzido = pedeMenosMovimento() || aparelhoFraco()
