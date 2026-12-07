import Blits from '@lightningjs/blits'

import { geo, tipo } from '../../theme/tokens.ts'

/**
 * Sublinhado do título do cartão em foco: um traço de `geo.traco` por linha (até 2), em
 * `cor.foco`. O `[u]` do Rich Text não serve: a espessura dele é fixa (fonte ÷ 20).
 *
 * Posição: o cartão em foco fica fixo no palco, então o traço também (base do título em
 * `geo.focoY + geo.faixaTitulo`, recuada de `geo.tracoRecuo`). Para saber se o título tem
 * 1 ou 2 linhas e qual a largura, um Text invisível (alpha 0,001: o renderer só faz layout
 * com alpha > 0) repete o título com o mesmo estilo e mede no `@loaded`.
 *
 * Padrão para novas telas: a tela passa só o texto (`titulo`) e se está em foco (`ativo`);
 * medidas e cores vêm de `theme/tokens.ts`.
 */
export default Blits.Component('SublinhadoTitulo', {
  template: `
    <Element>
      <Text
        :content="$titulo"
        font="$$theme.get('fonte.negrito')"
        :size="$tamanho"
        :lineheight="$altura"
        :letterspacing="$espacamento"
        :maxwidth="$larguraMax"
        maxlines="2"
        x="12"
        :y="$base"
        mount="{y: 1}"
        alpha="0.001"
        @loaded="$medir"
      />
      <Element
        :show="$mostrarUltima"
        x="12"
        :y="$yUltima"
        mount="{y: 1}"
        :w="$largura"
        :h="$traco"
        color="$$theme.get('cor.foco')"
      />
      <Element
        :show="$mostrarPrimeira"
        x="12"
        :y="$yPrimeira"
        mount="{y: 1}"
        :w="$largura"
        :h="$traco"
        color="$$theme.get('cor.foco')"
      />
    </Element>
  `,
  props: {
    titulo: '',
    /** traço visível (cartão em foco, na tela e com matérias carregadas) */
    ativo: false,
  },
  state() {
    return {
      largura: 0,
      alturaTexto: 0,
    }
  },
  computed: {
    tamanho() {
      return tipo.titulo.tamanho
    },
    altura() {
      return tipo.titulo.altura
    },
    espacamento() {
      return tipo.titulo.espacamento
    },
    larguraMax() {
      return geo.foto.w
    },
    traco() {
      return geo.traco
    },
    base() {
      return geo.focoY + geo.faixaTitulo
    },
    yUltima() {
      return this.base - geo.tracoRecuo
    },
    yPrimeira() {
      return this.yUltima - tipo.titulo.altura
    },
    // Cada `:show` lê todas as dependências antes de decidir: com `&&` no template, o
    // Blits só observa o que foi lido até a primeira condição falsa, e o traço da
    // primeira linha não aparecia quando a medida chegava depois.
    mostrarUltima() {
      const medido = this.largura > 0
      return this.ativo && medido
    },
    mostrarPrimeira() {
      const medido = this.largura > 0
      const duasLinhas = this.alturaTexto > tipo.titulo.altura * 1.5
      return this.ativo && medido && duasLinhas
    },
  },
  methods: {
    medir(dimensoes: { w: number; h: number }) {
      // Texto vazio ou escondido avisa com largura 0: ignorar.
      if (dimensoes.w <= 0) return
      this.largura = dimensoes.w
      this.alturaTexto = dimensoes.h
    },
  },
})
