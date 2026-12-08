import { reduzido } from '../../app/movimento.ts'
import { duracao, escala } from '../../theme/tokens.ts'

/**
 * Retorno visual do OK apertado (docs/design-system.md): o item em foco encolhe até
 * `escala.press` ao apertar e volta a 1 ao soltar. Só `scale`, a partir do centro (o pivot
 * padrão do Blits). Trecho comum de ItemNavegacao, Aba e dos cartões da Linha.
 */
export const escalaPress = (pressionado: boolean, destaque = false): number => {
  if (destaque) return pressionado ? escala.pressBotao : escala.foco
  return pressionado ? escala.press : 1
}

export const duracaoPress = (pressionado: boolean): number => {
  if (reduzido) return 0
  return pressionado ? duracao.pressAperta : duracao.pressSolta
}

/**
 * Valor para `:scale.transition` (item inteiro). `destaque`: botão em foco, 8% maior (o cartão
 * não usa); com o OK apertado vai a `escala.pressBotao`, menor que o repouso.
 */
export const transicaoPress = (pressionado: boolean, destaque = false) => ({
  value: escalaPress(pressionado, destaque),
  duration: duracaoPress(pressionado),
  easing: 'ease-out',
})
