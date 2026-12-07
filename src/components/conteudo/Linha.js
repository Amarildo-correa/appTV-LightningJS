/*
 * Adaptado de `List` do blits-components (https://github.com/lightning-js/blits-components),
 * Copyright 2024 Comcast Cable Communications Management, LLC, Apache-2.0.
 * Mudanças: o foco é decidido pela página (prop `indice`), não pelo foco do Blits;
 * itens virtualizados com `:range`; deslize desligado com a tecla segurada.
 */
import Blits from '@lightningjs/blits'

import Cartao from './Cartao.js'

/**
 * Trilho horizontal de cartões. O cartão em foco fica fixo na borda do palco e quem
 * desliza é o trilho. Só ficam montados o cartão anterior ao foco e os 3 seguintes
 * (os visíveis + 1 adiantado): as fotos só são pedidas para eles.
 */
export default Blits.Component('Linha', {
  components: {
    Cartao,
  },
  template: `
    <Element :x.transition="{value: $indice * -800, duration: $duracao, easing: 'ease-out'}">
      <Cartao
        :for="(item, index) in $itens"
        :range="{from: $inicio, to: $indice + 4}"
        key="$item.link"
        :x="$index * 800"
        item="$item"
        comEditoria="$comEditoria"
        :focado="$ativa && $index === $indice"
      />
    </Element>
  `,
  props: {
    /** @type {import('../../domain/materias.js').Materia[]} */
    itens: [],
    indice: 0,
    /** true quando o foco está nesta linha (zona de cartões e linha ativa) */
    ativa: false,
    comEditoria: false,
    /** duração do deslize em ms (0 com a tecla segurada) */
    duracao: 180,
  },
  computed: {
    inicio() {
      return Math.max(0, this.indice - 1)
    },
  },
})
