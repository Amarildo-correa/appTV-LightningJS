/*
 * Adaptado de `Menu` do blits-example-app (https://github.com/lightning-js/blits-example-app),
 * Copyright 2023 Comcast Cable Communications Management, LLC, Apache-2.0.
 * Mudanças: a coluna não desliza nem recebe o foco do Blits (a página decide o foco e passa
 * por props); itens em dois grupos (meio e base) e logo no topo, como no design system §5.1.
 */
import Blits from '@lightningjs/blits'

import type { Destino } from '../../domain/tipos.ts'

import ItemNavegacao from './ItemNavegacao.ts'
import Logo from './Logo.ts'
import { NAV } from '../../domain/catalogo.ts'

/**
 * Posição de cada item. A coluna tem tamanho fixo (480 px): abrir só mostra rótulos e
 * nome do logo (alpha) e a página empurra o palco. Grupo do meio a partir de y=348
 * (centrado entre o logo e a base); base de y=870 até a margem segura (1026). Passo 84.
 */
const itens: (Omit<Destino, 'grupo'> & { y: number; indice: number })[] = []
let meio = 0
let base = 0
for (let i = 0; i < NAV.length; i++) {
  const n = NAV[i]
  const y = n.grupo === 'meio' ? 348 + 84 * meio++ : 870 + 84 * base++
  itens.push({ id: n.id, rotulo: n.rotulo, icone: n.icone, y, indice: i })
}

export default Blits.Component('ColunaNavegacao', {
  components: {
    ItemNavegacao,
    Logo,
  },
  template: `
    <Element w="480" h="1080">
      <Logo :aberta="$aberta" :duracao="$duracao" :liberada="$liberada" />
      <ItemNavegacao
        :for="n in $itens"
        key="$n.id"
        x="96"
        :y="$n.y"
        item="$n"
        :ativo="$n.indice === $ativo"
        :focado="$aberta && $n.indice === $ativo"
        :aberta="$aberta"
        :pressionado="$pressionado && $aberta && $n.indice === $ativo"
        :duracao="$duracao"
        :liberada="$liberada"
      />
    </Element>
  `,
  props: {
    /** índice do destino atual em NAV (o item em foco quando a coluna está aberta) */
    ativo: 0,
    /** coluna aberta = foco na coluna */
    aberta: false,
    /** OK apertado com o foco na coluna */
    pressionado: false,
    duracao: 280,
    /** a moldura do Início já se revelou (app/revelacao.ts) */
    liberada: true,
  },
  state() {
    return {
      itens,
    }
  },
})
