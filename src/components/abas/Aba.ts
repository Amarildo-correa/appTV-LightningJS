/*
 * Adaptado de `Button` do blits-components (https://github.com/lightning-js/blits-components),
 * Copyright 2024 Comcast Cable Communications Management, LLC, Apache-2.0.
 * Mudanças: sem fundo nem `:effects` (removido no Blits v2); traço comum (`components/comum/Traco.ts`) sob o texto
 * no lugar do fundo de foco (design system §5.3); o foco vem por prop.
 */
import Blits from '@lightningjs/blits'

import Traco from '../comum/Traco.ts'
import { transicaoPress } from '../comum/press.ts'
import { corDoEstado } from '../../theme/tokens.ts'

/**
 * Aba de editoria: 56 px de altura, texto 28 px depois da borda. Mede a largura do texto
 * uma vez (`@loaded`) e avisa o trilho pelo evento `abaMedida`.
 */
export default Blits.Component('Aba', {
  template: `
    <Element h="56">
      <Element :w="$largura + 56" h="56" :scale.transition="$transicao">
        <Text
          :content="$rotulo"
          font="$$theme.get('fonte.semi')"
          size="30"
          lineheight="56"
          x="28"
          :color="$corAba"
          @loaded="$medir"
        />
        <Traco x="28" estilo="aba" :largura="$largura" :focado="$focada" :ativo="$selecionada" />
      </Element>
    </Element>
  `,
  components: {
    Traco,
  },
  props: {
    rotulo: '',
    indice: 0,
    selecionada: false,
    focada: false,
    /** foco na zona das abas: todas sobem para `tinta` */
    zona: false,
    /** OK apertado nesta aba (só a aba em foco): encolhe um pouco */
    pressionado: false,
  },
  state() {
    return {
      largura: 0,
    }
  },
  computed: {
    transicao() {
      return transicaoPress(this.pressionado, this.focada)
    },
    corAba() {
      return corDoEstado(this.focada, this.selecionada || this.zona)
    },
  },
  methods: {
    medir(dimensoes: { w: number }) {
      if (!(dimensoes.w > 0)) return
      this.largura = dimensoes.w
      this.$emit('abaMedida', { indice: this.indice, largura: dimensoes.w })
    },
  },
})
