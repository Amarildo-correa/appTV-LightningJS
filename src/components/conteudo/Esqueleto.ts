import Blits from '@lightningjs/blits'

import { esqueleto } from '../../theme/tokens.ts'

/**
 * Esqueleto de carregamento (design-system §5.5): 2 linhas × 3 cartões com as mesmas
 * medidas dos reais (tokens `esqueleto.cartao`), blocos em `neutro`, sem animação. A 2ª
 * barra do título varia de 55% a 70% por cartão para não parecer carimbada.
 *
 * Desenhado com retângulos simples (um quad cada, sem shader extra).
 */
const c = esqueleto.cartao

const blocos: { id: number; x: number; y: number; barra2: number }[] = []
for (let linha = 0; linha < c.linhas; linha++) {
  for (let col = 0; col < c.colunas; col++) {
    const id = linha * c.colunas + col
    blocos.push({
      id,
      x: col * c.passoX,
      y: linha * c.passoY,
      barra2: Math.round(c.larguraTexto * c.segundaBarra[id % c.segundaBarra.length]),
    })
  }
}

export default Blits.Component('Esqueleto', {
  template: `
    <Element>
      <Element :for="b in $blocos" key="$b.id" x="$b.x" y="$b.y">
        <Element
          x="$$theme.get('esqueleto.cartao.x')"
          y="$$theme.get('esqueleto.cartao.titulo.y')"
          w="$$theme.get('esqueleto.cartao.titulo.w')"
          h="$$theme.get('esqueleto.cartao.titulo.h')"
          color="$$theme.get('cor.neutro')"
        />
        <Element
          x="$$theme.get('esqueleto.cartao.x')"
          y="$$theme.get('esqueleto.cartao.titulo2.y')"
          w="$b.barra2"
          h="$$theme.get('esqueleto.cartao.titulo2.h')"
          color="$$theme.get('cor.neutro')"
        />
        <Element
          x="$$theme.get('esqueleto.cartao.x')"
          y="$$theme.get('esqueleto.cartao.apoio.y')"
          w="$$theme.get('esqueleto.cartao.apoio.w')"
          h="$$theme.get('esqueleto.cartao.apoio.h')"
          color="$$theme.get('cor.neutro')"
        />
        <Element
          x="$$theme.get('esqueleto.cartao.x')"
          y="$$theme.get('esqueleto.cartao.foto.y')"
          w="$$theme.get('esqueleto.cartao.foto.w')"
          h="$$theme.get('esqueleto.cartao.foto.h')"
          color="$$theme.get('cor.neutro')"
        />
      </Element>
    </Element>
  `,
  state() {
    return {
      blocos,
    }
  },
})
