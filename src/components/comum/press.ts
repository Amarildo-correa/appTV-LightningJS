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

/**
 * Pedaço comum de todo botão (ItemNavegacao, Aba, e a prop da Linha): a prop `pressionado` e a
 * transição de escala do botão. Espalhe nas opções do componente e use no template:
 * `<Element :scale.transition="$transicao">`. Botão novo: só isso, sem copiar a regra.
 */
export const propsPress = { pressionado: false }

export const computedPress = {
  transicao(this: { pressionado: boolean }) {
    return transicaoPress(this.pressionado, true)
  },
}
