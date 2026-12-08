/*
 * Adaptado de `Button` do blits-example-app (https://github.com/lightning-js/blits-example-app),
 * Copyright 2023 Comcast Cable Communications Management, LLC, Apache-2.0.
 * Mudanças: sem fundo nem `:effects` (removido no Blits v2); ícone + rótulo + traço inferior
 * do design system (§5.1); o foco vem por prop, decidido pela página.
 */
import Blits from '@lightningjs/blits'

import type { Destino } from '../../domain/tipos.ts'

import Traco from '../comum/Traco.ts'
import { transicaoPress } from '../comum/press.ts'
import { corDoEstado } from '../../theme/tokens.ts'

/**
 * Item da coluna de navegação: 320×72, ícone de 36 px em x=20 e rótulo 24 px depois.
 * Os dois ícones (contorno e sólido) ficam carregados e só trocam de alpha: o foco muda
 * no mesmo quadro da tecla, sem esperar textura.
 *
 * Traço (components/comum/Traco.ts) sob a linha de base do rótulo: só sob o ícone com a
 * coluna fechada, até o fim do rótulo com ela aberta.
 */
export default Blits.Component('ItemNavegacao', {
  template: `
    <Element w="320" h="72">
      <Element w="320" h="72" :scale.transition="$transicao">
        <Element
          :src="'icons/' + $item.icone + '.svg'"
          x="17"
          y="15"
          w="42"
          h="42"
          :alpha="$solido ? 0 : 1"
          :color="$corItem"
        />
        <Element
          :src="$srcSolido"
          x="17"
          y="15"
          w="42"
          h="42"
          :alpha="$solido ? 1 : 0"
          :color="$corItem"
        />
        <Text
          :content="$item.rotulo"
          font="$$theme.get('fonte.semi')"
          size="30"
          lineheight="72"
          x="80"
          :color="$corItem"
          :alpha.transition="{value: $alphaRotulo, duration: $duracao}"
          @loaded="$medir"
        />
        <Traco
          x="20"
          estilo="nav"
          :largura="$aberta ? 60 + $larguraRotulo : 36"
          :duracao="$duracao"
          :focado="$focado"
          :ativo="$ativo"
        />
      </Element>
    </Element>
  `,
  components: {
    Traco,
  },
  props: {
    item: {} as Pick<Destino, 'rotulo' | 'icone' | 'solido'>,
    /** destino atual (o último item focado) */
    ativo: false,
    focado: false,
    /** coluna aberta = foco na coluna (todos os itens sobem para `tinta`) */
    aberta: false,
    /** duração do abrir/fechar, em ms (0 com movimento reduzido) */
    duracao: 280,
    /** OK apertado neste item (só o item em foco): encolhe um pouco */
    pressionado: false,
  },
  state() {
    return {
      larguraRotulo: 0,
    }
  },
  computed: {
    alphaRotulo() {
      // 0,001 até medir: o renderer só gera o layout de texto com alpha > 0.
      if (this.aberta) return 1
      return this.larguraRotulo > 0 ? 0 : 0.001
    },
    /** Ícone do estado ativo/focado; sem versão sólida (`solido: false`), o mesmo contorno. */
    srcSolido() {
      const sufixo = this.item.solido === false ? '.svg' : '-solido.svg'
      return 'icons/' + this.item.icone + sufixo
    },
    solido() {
      return this.ativo || this.focado
    },
    transicao() {
      return transicaoPress(this.pressionado, this.focado)
    },
    corItem() {
      return corDoEstado(this.focado, this.ativo || this.aberta)
    },
  },
  methods: {
    medir(dimensoes: { w: number }) {
      // Medido uma vez, quando o texto fica pronto (nunca dentro de um tratamento de tecla).
      // Um texto escondido (alpha 0) perde o layout e pode avisar com largura 0: ignorar.
      if (dimensoes.w > 0) this.larguraRotulo = dimensoes.w
    },
  },
})
