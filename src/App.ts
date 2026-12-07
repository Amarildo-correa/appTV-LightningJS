import Blits from '@lightningjs/blits'

import Inicio from './pages/Inicio.ts'

/**
 * Aplicação: só a tela inicial, sem router (os outros destinos da coluna são telas
 * provisórias dentro dela). O foco vai para o Inicio, que trata todas as teclas.
 */
export default Blits.Application({
  components: {
    Inicio,
  },
  template: `
    <Element w="1920" h="1080" color="$$theme.get('cor.fundo')">
      <Inicio ref="inicio" />
    </Element>
  `,
  hooks: {
    // O Launch dá o foco ao App depois do ready; ao recebê-lo, o App o repassa ao Inicio.
    focus() {
      const inicio = this.$select('inicio')
      if (inicio && inicio.$focus) inicio.$focus()
    },
  },
})
