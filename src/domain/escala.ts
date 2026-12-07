/**
 * Escala do palco: o layout é desenhado em 1920×1080 e o canvas é redimensionado (em px CSS)
 * para caber inteiro na viewport, sem cortar e sem mudar a proporção.
 */

export interface Escala {
  /** Fator do canvas em px CSS (`pixelRatio` do Blits): canvas = palco × fator. */
  fator: number
  /**
   * Qualidade de renderização (`renderQuality` do Blits): fração do buffer do canvas em
   * relação ao tamanho CSS. Nunca passa de 1 e mantém o buffer em no máximo 1920×1080.
   */
  qualidade: number
}

export const escalaDoPalco = (
  largura: number,
  altura: number,
  palcoW: number,
  palcoH: number
): Escala => {
  const fator = Math.min(largura / palcoW, altura / palcoH)
  // Viewport ausente ou zerada (ex.: iframe oculto): não escala.
  if (!(fator > 0) || !isFinite(fator)) return { fator: 1, qualidade: 1 }
  return { fator, qualidade: fator > 1 ? 1 / fator : 1 }
}
