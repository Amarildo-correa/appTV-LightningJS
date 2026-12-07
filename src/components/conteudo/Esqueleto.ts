import Blits from '@lightningjs/blits'

/**
 * Esqueleto de carregamento (design-system §5.5): 2 linhas × 3 cartões com as mesmas
 * medidas dos reais, blocos em `neutro`, sem animação. A 2ª barra do título varia de
 * 55% a 70% por cartão para não parecer carimbada.
 *
 * Desenhado com retângulos simples (um quad cada, sem shader extra).
 */
const LARGURA_TEXTO = 736
const SEGUNDA_BARRA = [0.62, 0.55, 0.7, 0.68, 0.58, 0.64]

const blocos: { id: number; x: number; y: number; barra2: number }[] = []
for (let linha = 0; linha < 2; linha++) {
  for (let c = 0; c < 3; c++) {
    blocos.push({
      id: linha * 3 + c,
      x: c * 800,
      y: linha * 629,
      barra2: Math.round(LARGURA_TEXTO * SEGUNDA_BARRA[linha * 3 + c]),
    })
  }
}

export default Blits.Component('Esqueleto', {
  template: `
    <Element>
      <Element :for="b in $blocos" key="$b.id" x="$b.x" y="$b.y">
        <Element x="12" y="11.75" w="699" h="29" color="$$theme.get('cor.neutro')" />
        <Element x="12" y="64.25" w="$b.barra2" h="29" color="$$theme.get('cor.neutro')" />
        <Element x="12" y="119" w="221" h="20" color="$$theme.get('cor.neutro')" />
        <Element x="12" y="169" w="736" h="368" color="$$theme.get('cor.neutro')" />
      </Element>
    </Element>
  `,
  state() {
    return {
      blocos,
    }
  },
})
