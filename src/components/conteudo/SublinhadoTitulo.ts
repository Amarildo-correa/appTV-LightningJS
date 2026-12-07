import Blits from '@lightningjs/blits'

import Traco from '../comum/Traco.ts'
import { geo, tipo } from '../../theme/tokens.ts'

/** Opacidade do sublinhado no início do pulso. */
const PULSO_ALPHA = 0.25

/** Timer do pulso (um título novo reinicia o pulso). */
let timerPulso: ReturnType<typeof setTimeout> | 0 = 0

/** Números por glyph no layout SDF simples do renderer: x, y, w, h, u, v, uw, vh. */
const PASSO_GLYPH = 8

/**
 * Largura de cada linha do texto, como um text-decoration: até o fim do último glyph da
 * linha. O Blits só passa w e h no `@loaded`; as linhas saem do layout que o renderer guarda
 * no nó (`node._renderInfo.layout`, campo interno do Lightning 3: glyphs em unidades de
 * desenho, `fontScale` e `lineHeight` em px). Devolve null se essa estrutura mudar numa
 * versão nova; aí os traços usam a largura total.
 */
const largurasDasLinhas = (elemento: unknown): number[] | null => {
  const node = (elemento as { node?: { _renderInfo?: { layout?: unknown } } } | null)?.node
  const layout = node?._renderInfo?.layout as
    | {
        glyphs?: unknown
        glyphCount?: unknown
        fontScale?: unknown
        lineHeight?: unknown
        richText?: unknown
      }
    | undefined
  if (!layout || layout.richText !== false) return null
  const { glyphs, glyphCount, fontScale, lineHeight } = layout
  if (!(glyphs instanceof Float32Array) || typeof glyphCount !== 'number') return null
  if (typeof fontScale !== 'number' || typeof lineHeight !== 'number' || !(lineHeight > 0))
    return null
  const larguras: number[] = []
  for (let i = 0; i < glyphCount; i++) {
    const o = i * PASSO_GLYPH
    const linha = Math.max(0, Math.floor((glyphs[o + 1] * fontScale) / lineHeight))
    const fim = (glyphs[o] + glyphs[o + 2]) * fontScale
    if (!(fim <= (larguras[linha] || 0))) larguras[linha] = fim
  }
  return larguras.length > 0 ? larguras : null
}

/**
 * Sublinhado do título do cartão em foco: um `Traco` (components/comum) por linha (até 2),
 * em foco. O `[u]` do Rich Text não serve: a espessura dele é fixa (fonte ÷ 20).
 *
 * Posição: o cartão em foco fica fixo no palco, então o traço também. Cada Traco fica no
 * topo da sua linha (o título termina em `geo.focoY + geo.faixaTitulo`) e se põe sob a
 * linha de base, à mesma distância dos outros traços. Para saber se o título tem
 * 1 ou 2 linhas e a largura de cada uma (cada traço vai até o fim da sua linha), um Text invisível (alpha 0,001: o renderer só faz layout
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
      <Element :alpha.transition="{value: $alphaPulso, duration: $durPulsoAtual}">
        <Traco x="12" :y="$yUltima" estilo="titulo" :largura="$larguraUltima" :focado="$mostrarUltima" />
        <Traco x="12" :y="$yPrimeira" estilo="titulo" :largura="$larguraPrimeira" :focado="$mostrarPrimeira" />
      </Element>
    </Element>
  `,
  components: {
    Traco,
  },
  props: {
    titulo: '',
    /** traço visível (cartão em foco, na tela e com matérias carregadas) */
    ativo: false,
    /** duração do pulso ao trocar de título, em ms (0 desliga: tecla segurada, movimento reduzido) */
    pulso: 0,
  },
  state() {
    return {
      largura: 0,
      larguraPrimeira: 0,
      larguraUltima: 0,
      alturaTexto: 0,
      alphaPulso: 1,
      durPulsoAtual: 0,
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
    base() {
      return geo.focoY + geo.faixaTitulo
    },
    /** topo da última linha do título */
    yUltima() {
      return this.base - tipo.titulo.altura
    },
    yPrimeira() {
      return this.yUltima - tipo.titulo.altura
    },
    // Cada traço lê todas as dependências antes de decidir: com `&&` no template, o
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
    medir(dimensoes: { w: number; h: number }, elemento?: unknown) {
      // Texto vazio ou escondido avisa com largura 0: ignorar.
      if (dimensoes.w <= 0) return
      const linhas = largurasDasLinhas(elemento)
      this.larguraPrimeira = linhas && linhas[0] ? linhas[0] : dimensoes.w
      this.larguraUltima = linhas ? linhas[linhas.length - 1] || dimensoes.w : dimensoes.w
      this.largura = dimensoes.w
      this.alturaTexto = dimensoes.h
      this.pulsar()
    },

    /**
     * Pulso leve ao trocar de título: os traços caem para `PULSO_ALPHA` na hora e voltam a 1
     * no tempo de `pulso`. Só os traços: o título e o cartão não mudam.
     */
    pulsar() {
      if (!(this.pulso > 0)) return
      if (timerPulso) this.$clearTimeout(timerPulso)
      this.durPulsoAtual = 0
      this.alphaPulso = PULSO_ALPHA
      timerPulso = this.$setTimeout(() => {
        timerPulso = 0
        this.durPulsoAtual = this.pulso
        this.alphaPulso = 1
      }, 16)
    },
  },
})
