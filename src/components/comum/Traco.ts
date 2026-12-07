import Blits from '@lightningjs/blits'

import type { EstiloTraco } from '../../theme/tokens.ts'

import { corDoEstado, geo, linhaDeBase, tipo } from '../../theme/tokens.ts'

/**
 * Traço de estado, o mesmo em toda a interface (exceto a moldura da foto): item da coluna,
 * aba e sublinhado do título do cartão. Mesma espessura (`geo.traco`) e a mesma distância
 * do texto em foco e ativo (`geo.tracoVao`, da linha de base ao topo do traço; botões mais
 * afastados que o título).
 *
 * Uso: posicione o Traco no topo da linha de texto (mesmo `x` e `y` do Text) e diga o
 * `estilo` do texto (tamanho e altura de linha vêm de `tipo`); o traço calcula a linha de
 * base. Cor pela regra única `corDoEstado`: em foco `cor.foco`, ativo (destino atual, aba
 * selecionada) `cor.tinta`, em repouso oculto.
 *
 * O traço é um filho, não a raiz: cor e alpha não valem na raiz do template.
 */
export default Blits.Component('Traco', {
  template: `
    <Element>
      <Element
        :y="$topo"
        :w.transition="{value: $largura, duration: $duracao}"
        :h="$espessura"
        :color="$cor"
        :alpha="$visivel ? 1 : 0"
      />
    </Element>
  `,
  props: {
    estilo: 'titulo' as EstiloTraco,
    largura: 0,
    focado: false,
    ativo: false,
    /** piscada: traço transparente (alpha 0), com foco, largura e cor intactos */
    apagado: false,
    /** transição da largura, em ms (a coluna abrindo estica o traço do item) */
    duracao: 0,
  },
  computed: {
    topo() {
      const t = tipo[this.estilo]
      return linhaDeBase(t.tamanho, t.altura) + geo.tracoVao[this.estilo]
    },
    espessura() {
      return geo.traco
    },
    cor() {
      return corDoEstado(this.focado, this.ativo)
    },
    visivel() {
      // Lê as duas props antes de decidir (o Blits só observa o que foi lido).
      const focado = this.focado
      const ativo = this.ativo
      const opaco = !this.apagado
      return (focado || ativo) && this.largura > 0 && opaco
    },
  },
})
