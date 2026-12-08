import Blits from '@lightningjs/blits'

import { esqueleto } from '../../theme/tokens.ts'

/**
 * Esqueleto do trilho de abas, até a fonte chegar: barras estáticas e iguais em `neutro`
 * (tokens `esqueleto.aba`). Não segue as medidas das abas reais: se a UI mudar, ajustar
 * os tokens à parte.
 */
const barras: { id: number; x: number }[] = []
for (let i = 0; i < esqueleto.aba.quantidade; i++) {
  barras.push({ id: i, x: esqueleto.aba.x + i * esqueleto.aba.passo })
}

export default Blits.Component('EsqueletoAbas', {
  template: `
    <Element>
      <Element
        :for="b in $barras"
        key="$b.id"
        x="$b.x"
        y="$$theme.get('esqueleto.aba.y')"
        w="$$theme.get('esqueleto.aba.w')"
        h="$$theme.get('esqueleto.aba.h')"
        color="$$theme.get('cor.neutro')"
      />
    </Element>
  `,
  state() {
    return {
      barras,
    }
  },
})
