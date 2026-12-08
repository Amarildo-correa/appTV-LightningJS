/*
 * Adaptado de `List` do blits-components (https://github.com/lightning-js/blits-components),
 * Copyright 2024 Comcast Cable Communications Management, LLC, Apache-2.0, e do cartão
 * `PosterTitle` do blits-example-app (https://github.com/lightning-js/blits-example-app),
 * Copyright 2023 Comcast Cable Communications Management, LLC, Apache-2.0.
 * Mudanças: o foco é decidido pela página (prop `indice`), não pelo foco do Blits; itens
 * virtualizados com `:range`; deslize em velocidade constante com a tecla segurada; o cartão deixou de
 * ser um componente e virou elementos simples no for-loop (ver abaixo).
 */
import Blits from '@lightningjs/blits'

import type { CartaoVisao } from '../../domain/tipos.ts'

import { duracaoPress, escalaPress, propsPress } from '../comum/press.ts'

/**
 * Trilho horizontal de cartões (design-system §5.4). O cartão em foco fica fixo na borda
 * do palco e quem desliza é o trilho. Só ficam montados o cartão anterior ao foco e os 3
 * seguintes (os visíveis + 1 adiantado): as fotos só são pedidas para eles. Com a tecla
 * segurada, sem o adiantado (`enxuta`).
 *
 * Cartão: faixa de texto fixa (título em até 2 linhas, alinhado embaixo pelo `mount`, e
 * linha de apoio) + foto 2:1. O foco só troca a cor do título, na hora; a borda de
 * foco e o sublinhado do título são desenhados uma vez só, fixos no palco (pages/Inicio.ts).
 *
 * Desempenho: cada cartão é um grupo de elementos, não um componente. Um componente por
 * cartão criava estado, computed e efeitos a cada montagem (5 por linha nova), e esse era
 * o maior custo ao descer de linha em CPU lenta. O texto já vem pronto (paraCartao).
 * O ícone de "sem imagem" fica sempre por baixo da foto: aparece se ela não existir ou
 * falhar, sem estado por cartão.
 */
export default Blits.Component('Linha', {
  template: `
    <Element :x.transition="{value: $indice * -800, duration: $duracao, easing: $curva}">
      <Element
        :for="(item, index) in $itens"
        :range="{from: $inicio, to: $fim}"
        key="$item.id"
        :x="$index * 800"
        w="$$theme.get('moldura.w')"
        h="$$theme.get('moldura.h')"
        :scale.transition="{value: $index === $indice ? $escalaAlvo : 1, duration: $durPress, easing: 'ease-out'}"
      >
        <Text
          :content="$item.titulo"
          font="$$theme.get('fonte.negrito')"
          size="42"
          lineheight="52.5"
          letterspacing="-0.42"
          maxwidth="736"
          maxlines="2"
          x="12"
          y="105"
          mount="{y: 1}"
          :color="$ativa && $index === $indice ? $$theme.get('cor.foco') : $$theme.get('cor.repouso')"
        />
        <Layout x="12" y="113" h="32">
          <Text
            :content="$item.editoria"
            font="$$theme.get('fonte.media')"
            size="26"
            lineheight="32"
            letterspacing="1.56"
            color="$$theme.get('cor.repouso')"
          />
          <Text
            :content="$item.apoio"
            font="$$theme.get('fonte.media')"
            size="26"
            lineheight="32"
            color="$$theme.get('cor.repouso')"
          />
        </Layout>
        <Element x="12" y="169" w="736" h="368" color="$$theme.get('cor.neutro')">
          <Element
            src="icons/sem-imagem.svg"
            x="320"
            y="136"
            w="96"
            h="96"
            color="$$theme.get('cor.iconeFallback')"
          />
          <Element :src="$item.imagem" fit="cover" w="736" h="368" />
        </Element>
      </Element>
    </Element>
  `,
  props: {
    itens: [] as CartaoVisao[],
    indice: 0,
    /** true quando o foco está nesta linha (zona de cartões e linha ativa) */
    ativa: false,
    /** duração do deslize em ms (com a tecla segurada, a do passo: docs/teclas-youtube-tv.md) */
    duracao: 180,
    /** curva do deslize: `linear` depois de 2 s segurando (velocidade constante) */
    curva: 'ease-out',
    /**
     * Tecla segurada: sem o cartão adiantado, e sem o anterior nas linhas que não estão em
     * foco (cada linha nova custa 40% menos enquanto se rola rápido). Na linha em foco o
     * anterior fica: com o deslize animado, ele sai pela esquerda em vez de sumir.
     * Os outros entram quando a tecla é solta.
     */
    enxuta: false,
    /** `pressionado`: OK apertado no cartão em foco desta linha, o cartão inteiro encolhe */
    ...propsPress,
  },
  computed: {
    escalaAlvo() {
      return escalaPress(this.pressionado)
    },
    durPress() {
      return duracaoPress(this.pressionado)
    },
    inicio() {
      return this.enxuta && !this.ativa ? this.indice : Math.max(0, this.indice - 1)
    },
    fim() {
      return this.indice + (this.enxuta ? 3 : 4)
    },
  },
})
