/**
 * Lê da janela o que `domain/escala.ts` precisa para escolher a escala e a qualidade do buffer.
 * Usado na abertura (`configuracao.ts`) e no resize ao vivo (`redimensionar.ts`).
 */
import { escalaDoPalco } from '../domain/escala.ts'
import type { Escala, Painel } from '../domain/escala.ts'

/** `?qualidade=<n>` força a qualidade do buffer (ex.: 1, 1.5, 2). Ausente ou inválido: undefined. */
const qualidadeForcada = (): number | undefined => {
  const achado = /[?&]qualidade=([0-9.]+)/.exec(location.search)
  const valor = achado ? parseFloat(achado[1]) : NaN
  return valor > 0 && isFinite(valor) ? valor : undefined
}

export const lerPainel = (): Painel => ({
  dpr: window.devicePixelRatio || 1,
  nucleos: navigator.hardwareConcurrency || 1,
  forcada: qualidadeForcada(),
})

/** Escala do palco 1920×1080 para a viewport atual. */
export const escalaAtual = (): Escala =>
  escalaDoPalco(window.innerWidth, window.innerHeight, 1920, 1080, lerPainel())
