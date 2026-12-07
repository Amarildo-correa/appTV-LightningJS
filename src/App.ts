import Blits from '@lightningjs/blits'

import { acompanharViewport, renderizadorDo } from './app/redimensionar.ts'
import Inicio from './pages/Inicio.ts'

/** Para de ouvir o resize da janela (só há um App). */
let pararDeAcompanhar: (() => void) | null = null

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
    // Reescala o palco se a viewport mudar com o app aberto (ver app/redimensionar.ts).
    ready() {
      const renderizador = renderizadorDo(this)
      if (renderizador) pararDeAcompanhar = acompanharViewport(renderizador)
      else console.warn('Read on TV: renderizador não encontrado; a escala não acompanha o resize.')
    },
    destroy() {
      if (pararDeAcompanhar) pararDeAcompanhar()
      pararDeAcompanhar = null
    },
    // O Launch dá o foco ao App depois do ready; ao recebê-lo, o App o repassa ao Inicio.
    focus() {
      const inicio = this.$select('inicio')
      if (inicio && inicio.$focus) inicio.$focus()
    },
  },
})
