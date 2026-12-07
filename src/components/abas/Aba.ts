/*
 * Adaptado de `Button` do blits-components (https://github.com/lightning-js/blits-components),
 * Copyright 2024 Comcast Cable Communications Management, LLC, Apache-2.0.
 * Mudanças: sem fundo nem `:effects` (removido no Blits v2); traço (`geo.traco`) apoiado na régua
 * no lugar do fundo de foco (design system §5.3); o foco vem por prop.
 */
import Blits from '@lightningjs/blits'

import { cor, geo } from '../../theme/tokens.ts'

/**
 * Aba de editoria: 56 px de altura, texto 28 px depois da borda. Mede a largura do texto
 * uma vez (`@loaded`) e avisa o trilho pelo evento `abaMedida`.
 */
export default Blits.Component('Aba', {
  template: `
    <Element h="56">
      <Text
        :content="$rotulo"
        font="$$theme.get('fonte.semi')"
        size="30"
        lineheight="56"
        x="28"
        :color="$corAba"
        @loaded="$medir"
      />
      <Element
        x="28"
        y="56"
        mount="{y: 1}"
        :w="$largura"
        :h="$traco"
        :color="$corAba"
        :alpha="$selecionada ? 1 : 0"
      />
    </Element>
  `,
  props: {
    rotulo: '',
    indice: 0,
    selecionada: false,
    focada: false,
    /** foco na zona das abas: todas sobem para `tinta` */
    zona: false,
  },
  state() {
    return {
      largura: 0,
    }
  },
  computed: {
    traco() {
      return geo.traco
    },
    corAba() {
      if (this.focada) return cor.foco
      return this.selecionada || this.zona ? cor.tinta : cor.repouso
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
