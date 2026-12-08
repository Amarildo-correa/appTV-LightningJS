/*
 * Adaptado de `Button` do blits-example-app (https://github.com/lightning-js/blits-example-app),
 * Copyright 2023 Comcast Cable Communications Management, LLC, Apache-2.0.
 * Mudanças: sem fundo nem `:effects` (removido no Blits v2); ícone + rótulo + traço inferior
 * do design system (§5.1); o foco vem por prop, decidido pela página.
 */
import Blits from '@lightningjs/blits'

import type { Destino } from '../../domain/tipos.ts'

import Traco from '../comum/Traco.ts'
import { computedPress, propsPress } from '../comum/press.ts'
import { computedRevelacao, parteNav, propsRevelacao, watchRevelacao } from '../../app/revelacao.ts'
import { corDoEstado } from '../../theme/tokens.ts'

/**
 * Item da coluna de navegação: 320×72, ícone de 36 px em x=20 e rótulo 24 px depois.
 * Os dois ícones (contorno e sólido) ficam carregados e só trocam de alpha: o foco muda
 * no mesmo quadro da tecla, sem esperar textura.
 *
 * Traço (components/comum/Traco.ts) sob a linha de base do rótulo: só sob o ícone com a
 * coluna fechada, até o fim do rótulo com ela aberta.
 *
 * Esqueleto (tokens `esqueleto.nav`): um quadrado estático no lugar do ícone até a textura
 * chegar e a moldura se revelar junta (app/revelacao.ts). Até lá os ícones ficam com alpha
 * 0,001, não 0, para a textura carregar, e o traço fica escondido.
 */
export default Blits.Component('ItemNavegacao', {
  template: `
    <Element w="320" h="72">
      <Element w="320" h="72" :scale.transition="$transicao">
        <Element
          :show="!$revelada"
          x="$$theme.get('esqueleto.nav.x')"
          y="$$theme.get('esqueleto.nav.y')"
          w="$$theme.get('esqueleto.nav.lado')"
          h="$$theme.get('esqueleto.nav.lado')"
          color="$$theme.get('cor.neutro')"
        />
        <Element :alpha="$revelada ? 1 : 0.001">
          <Element
            :src="'icons/' + $item.icone + '.svg'"
            x="17"
            y="15"
            w="42"
            h="42"
            :alpha="$solido ? 0 : 1"
            :color="$corItem"
            @loaded="$contornoCarregou"
            @error="$contornoCarregou"
          />
          <Element
            :src="$srcSolido"
            x="17"
            y="15"
            w="42"
            h="42"
            :alpha="$solido ? 1 : 0"
            :color="$corItem"
            @loaded="$solidoCarregou"
            @error="$solidoCarregou"
          />
        </Element>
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
        <Element :alpha="$revelada ? 1 : 0">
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
    </Element>
  `,
  components: {
    Traco,
  },
  props: {
    item: {} as Pick<Destino, 'id' | 'rotulo' | 'icone' | 'solido'>,
    /** destino atual (o último item focado) */
    ativo: false,
    focado: false,
    /** coluna aberta = foco na coluna (todos os itens sobem para `tinta`) */
    aberta: false,
    /** duração do abrir/fechar, em ms (0 com movimento reduzido) */
    duracao: 280,
    /** `pressionado`: OK apertado neste item (só o item em foco), ver comum/press.ts */
    ...propsPress,
    /** `liberada`: a moldura do Início já se revelou (app/revelacao.ts) */
    ...propsRevelacao,
  },
  state() {
    return {
      larguraRotulo: 0,
      /** textura de cada ícone pronta (ou falhou: o esqueleto não fica para sempre) */
      contornoPronto: false,
      solidoPronto: false,
    }
  },
  computed: {
    /** ícone à vista carregado (ou falhou) e, com o rótulo à vista, o rótulo medido */
    pronta() {
      const icone = this.solido ? this.solidoPronto : this.contornoPronto
      return icone && (!this.aberta || this.larguraRotulo > 0)
    },
    parte() {
      return parteNav(this.item.id)
    },
    ...computedRevelacao,
    alphaRotulo() {
      // 0,001 até medir (e até a revelação): o renderer só gera o layout de texto com alpha > 0.
      if (!this.revelada) return 0.001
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
    ...computedPress,
    corItem() {
      return corDoEstado(this.focado, this.ativo || this.aberta)
    },
  },
  watch: {
    ...watchRevelacao,
  },
  methods: {
    contornoCarregou() {
      if (!this.contornoPronto) this.contornoPronto = true
    },
    solidoCarregou() {
      if (!this.solidoPronto) this.solidoPronto = true
    },
    medir(dimensoes: { w: number }) {
      // Medido uma vez, quando o texto fica pronto (nunca dentro de um tratamento de tecla).
      // Um texto escondido (alpha 0) perde o layout e pode avisar com largura 0: ignorar.
      if (dimensoes.w > 0) this.larguraRotulo = dimensoes.w
    },
  },
})
