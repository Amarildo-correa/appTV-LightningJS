import { reduzido } from '../../app/movimento.ts'
import { duracao, escala } from '../../theme/tokens.ts'

/**
 * Retorno visual do OK apertado (docs/design-system.md): o item em foco encolhe até
 * `escala.press` ao apertar e volta a 1 ao soltar. Só `scale`, a partir do centro (o pivot
 * padrão do Blits). Trecho comum de ItemNavegacao, Aba e dos cartões da Linha.
 */
export const escalaPress = (pressionado: boolean, botao = false): number => {
  if (!pressionado) return 1
  return botao ? escala.pressBotao : escala.press
}

export const duracaoPress = (pressionado: boolean): number => {
  if (reduzido) return 0
  return pressionado ? duracao.pressAperta : duracao.pressSolta
}

/** Valor para `:scale.transition` (item inteiro). `botao`: botão (6% menor), não o cartão. */
export const transicaoPress = (pressionado: boolean, botao = false) => ({
  value: escalaPress(pressionado, botao),
  duration: duracaoPress(pressionado),
  easing: 'ease-out',
})
