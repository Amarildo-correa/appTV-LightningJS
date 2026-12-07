/*
 * Adaptado de `PosterTitle` do blits-example-app
 * (https://github.com/lightning-js/blits-example-app), Copyright 2023 Comcast Cable
 * Communications Management, LLC, Apache-2.0. Ajustado ao design system (cartão §5.4).
 */
import Blits from '@lightningjs/blits'

import { rotuloEditoria } from '../../domain/materias.js'
import { tempoRelativo } from '../../domain/tempo.js'

/**
 * Cartão de matéria: faixa de texto fixa (título em até 2 linhas, alinhado embaixo, e
 * linha de apoio) + foto 2:1 numa moldura. O foco só troca cor, sublinhado e borda, na
 * hora: o cartão não cresce nem se move (sem escala, ao contrário do original).
 */
export default Blits.Component('Cartao', {
  template: `
    <Element w="760" h="549">
      <Text
        :content="$tituloExibido"
        :rich="$focado"
        font="$$theme.get('fonte.negrito')"
        size="42"
        lineheight="52.5"
        letterspacing="-0.42"
        maxwidth="736"
        maxlines="2"
        x="12"
        y="105"
        mount="{y: 1}"
        :color="$focado ? $$theme.get('cor.foco') : $$theme.get('cor.repouso')"
      />
      <Layout x="12" y="113" h="32">
        <Text
          :show="$editoria !== ''"
          :content="$editoria"
          font="$$theme.get('fonte.media')"
          size="26"
          lineheight="32"
          letterspacing="1.56"
          color="$$theme.get('cor.repouso')"
        />
        <Text
          :content="$apoio"
          font="$$theme.get('fonte.media')"
          size="26"
          lineheight="32"
          color="$$theme.get('cor.repouso')"
        />
      </Layout>
      <Element y="157" w="760" h="392">
        <Element :show="$focado" w="760" h="392" color="$$theme.get('cor.foco')">
          <Element x="6" y="6" w="748" h="380" color="$$theme.get('cor.fundo')" />
        </Element>
        <Element x="12" y="12" w="736" h="368" color="$$theme.get('cor.neutro')" />
        <Element
          :show="$semImagem"
          src="icons/sem-imagem.svg"
          x="332"
          y="148"
          w="96"
          h="96"
          color="$$theme.get('cor.iconeFallback')"
        />
        <Element
          :show="!$semImagem"
          :src="$item.imagem"
          fit="cover"
          x="12"
          y="12"
          w="736"
          h="368"
          @error="$fotoFalhou"
        />
      </Element>
    </Element>
  `,
  props: {
    /** @type {import('../../domain/materias.js').Materia} */
    item: {},
    focado: false,
    /** Na aba "Últimas" a linha de apoio mostra a editoria; dentro de uma editoria, só o tempo. */
    comEditoria: false,
  },
  state() {
    return {
      falhou: false,
    }
  },
  computed: {
    semImagem() {
      return !this.item.imagem || this.falhou
    },
    tituloExibido() {
      // Sublinhado do foco por Rich Text; colchetes já saíram do título no serviço.
      return this.focado ? '[u]' + this.item.titulo + '[/u]' : this.item.titulo
    },
    editoria() {
      return this.comEditoria ? rotuloEditoria(this.item.editoria) : ''
    },
    apoio() {
      const tempo = tempoRelativo(this.item.data)
      if (this.editoria === '') return tempo
      return tempo ? ' | ' + tempo : ''
    },
  },
  methods: {
    fotoFalhou() {
      this.falhou = true
    },
  },
})
