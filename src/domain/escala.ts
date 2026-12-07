/**
 * Escala do palco: o layout é desenhado em 1920×1080 e o canvas é redimensionado (em px CSS)
 * para caber inteiro na viewport, sem cortar e sem mudar a proporção.
 */

export interface Escala {
  /** Fator do canvas em px CSS (`pixelRatio` do Blits): canvas = palco × fator. */
  fator: number
  /**
   * Qualidade de renderização (`renderQuality` do Blits): buffer do canvas ÷ tamanho CSS.
   * Por padrão nunca passa de 1 e mantém o buffer em no máximo 1920×1080; em painel denso e
   * com CPU boa pode chegar a `QUALIDADE_MAXIMA` (ver `qualidadeDoBuffer`).
   */
  qualidade: number
}

/** O que se sabe do painel e do pedido do usuário para escolher a qualidade do buffer. */
export interface Painel {
  /** `devicePixelRatio` da janela. */
  dpr: number
  /** `navigator.hardwareConcurrency` (núcleos lógicos). */
  nucleos: number
  /** Valor de `?qualidade=<n>`, se houver: vence qualquer regra. */
  forcada?: number
}

/** Teto da qualidade em TV 4K: buffer de 2880×1620 em vez de 3840×2160 (alivia o GPU). */
export const QUALIDADE_MAXIMA = 1.5

/**
 * Qualidade do buffer. `?qualidade=<n>` (positivo) vence. Em painel com dpr ≥ 2 e ao menos
 * 4 núcleos vale `min(dpr, 1.5)`; nos demais, o padrão: 1, ou 1/fator se o canvas passa do palco.
 */
export const qualidadeDoBuffer = (fator: number, painel?: Painel): number => {
  if (painel) {
    if (painel.forcada !== undefined && painel.forcada > 0 && isFinite(painel.forcada)) {
      return painel.forcada
    }
    if (painel.dpr >= 2 && painel.nucleos >= 4) return Math.min(painel.dpr, QUALIDADE_MAXIMA)
  }
  return fator > 1 ? 1 / fator : 1
}

export const escalaDoPalco = (
  largura: number,
  altura: number,
  palcoW: number,
  palcoH: number,
  painel?: Painel
): Escala => {
  const fator = Math.min(largura / palcoW, altura / palcoH)
  // Viewport ausente ou zerada (ex.: iframe oculto): não escala.
  if (!(fator > 0) || !isFinite(fator)) return { fator: 1, qualidade: 1 }
  return { fator, qualidade: qualidadeDoBuffer(fator, painel) }
}
