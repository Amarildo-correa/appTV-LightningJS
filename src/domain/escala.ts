/**
 * Escala do palco: o layout é desenhado em 1920×1080 e o canvas é redimensionado (em px CSS)
 * para caber inteiro na viewport, sem cortar e sem mudar a proporção.
 */

export interface Escala {
  /** Fator do canvas em px CSS (`pixelRatio` do Blits): canvas = palco × fator. */
  fator: number
  /**
   * Qualidade de renderização (`renderQuality` do Blits): buffer do canvas ÷ tamanho CSS.
   * Por padrão acompanha o dpr e mantém o buffer em no máximo 1920×1080; em painel denso e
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
 * Qualidade do buffer. `?qualidade=<n>` (positivo) vence. O padrão segue os pixels físicos até o
 * tamanho do palco: `min(dpr, 1/fator)`, nunca abaixo de 1 se o canvas cabe no palco. Assim a TV
 * 1080p a 320 dpi (viewport 960×540, dpr 2) desenha em 1920×1080 nítido, e não em 960×540 esticado.
 * Em painel com dpr ≥ 2 e ao menos 4 núcleos sobe até `min(dpr, 1.5)` (TV 4K: 2880×1620).
 */
export const qualidadeDoBuffer = (fator: number, painel?: Painel): number => {
  const dpr = painel && painel.dpr > 1 ? painel.dpr : 1
  const padrao = Math.min(dpr, 1 / fator)
  if (!painel) return padrao
  if (painel.forcada !== undefined && painel.forcada > 0 && isFinite(painel.forcada)) {
    return painel.forcada
  }
  if (painel.dpr >= 2 && painel.nucleos >= 4) {
    return Math.max(padrao, Math.min(painel.dpr, QUALIDADE_MAXIMA))
  }
  return padrao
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
