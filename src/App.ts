import Blits from '@lightningjs/blits'

import { acompanharViewport, renderizadorDo } from './app/redimensionar.ts'
import Inicio from './pages/Inicio.ts'
import Materia from './pages/Materia.ts'

/** Para de ouvir o resize da janela (só há um App). */
let pararDeAcompanhar: (() => void) | null = null

/**
 * Aplicação com duas rotas (hash): `#/` a tela inicial e `#/materia/:id` a matéria. O
 * Início fica vivo (`keepAlive`) enquanto a matéria está na tela: ao voltar, aba, linha e
 * cartão em foco são os mesmos. Os outros destinos da coluna são telas montadas dentro do
 * Início (a coluna é fixa, como no YouTube TV; ver domain/navegacao.ts). O foco vai para a página da rota, que trata as teclas.
 *
 * O app Android abre a matéria pelo deep link `readontv://materia/<id>`, que a Activity
 * troca por `#/materia/<id>` (android/, Watch Next).
 */
export default Blits.Application({
  template: `
    <Element w="1920" h="1080" color="$$theme.get('cor.fundo')">
      <RouterView ref="rota" w="1920" h="1080" />
    </Element>
  `,
  router: {
    routes: [
      { path: '/', component: Inicio, options: { keepAlive: true } },
      { path: '/materia/:id', component: Materia },
    ],
  },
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
    // O Launch dá o foco ao App depois do ready; o App o repassa ao RouterView, que o
    // entrega à página da rota (ou o router a foca ao terminar de navegar).
    focus() {
      const rota = this.$select('rota')
      if (rota && rota.$focus) rota.$focus()
    },
  },
})
