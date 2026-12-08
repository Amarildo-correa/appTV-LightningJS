import Blits from '@lightningjs/blits'

import Aba from './Aba.ts'
import EsqueletoAbas from './EsqueletoAbas.ts'
import { ABAS } from '../../domain/catalogo.ts'
import { computedRevelacao, propsRevelacao, watchRevelacao } from '../../app/revelacao.ts'

/** Cada aba: texto + 2 × 28 de padding; 12 px entre abas. */
const PADDING = 56
const VAO = 12
/** Área segura da direita, a partir da borda do palco: 1920 − 216 − 96. */
const CABE = 1608
/** Borda do palco dentro do cabeçalho (o cabeçalho começa no x 0 da tela). */
const PALCO_X = 216

const abas = ABAS.map((a, i) => ({ id: a.id, rotulo: a.rotulo, indice: i }))
/**
 * Trilho de abas (design-system §5.3). A aba selecionada fica fixa onde fica a 1ª e quem
 * desliza é o trilho. O cabeçalho recorta 1920×110 a partir do x 0 da tela: as abas
 * anteriores aparecem como peek à esquerda (somem com a coluna aberta) e as seguintes,
 * cortadas pela borda direita. Se todas couberem até a área segura, o trilho não desliza.
 *
 * As larguras chegam pelo evento `abaMedida`, uma vez por aba, quando o texto fica pronto.
 * Até lá o trilho fica com alpha 0,001, não 0: o renderer só gera o layout de um texto
 * cujo pai tem alpha > 0 (CoreTextNode.allowTextGeneration). O esqueleto sai quando as
 * abas estão medidas e a moldura do Início se revela junta (app/revelacao.ts).
 */
export default Blits.Component('Abas', {
  components: {
    Aba,
    EsqueletoAbas,
  },
  template: `
    <Element w="1920" h="110" clipping="true">
      <EsqueletoAbas :show="!$revelada" y="54" />
      <Element
        y="54"
        :x.transition="{value: $trilhoX, duration: $pronta ? $duracao : 0, easing: 'ease-out'}"
        :alpha="$revelada ? 1 : 0.001"
      >
        <Aba
          :for="a in $abas"
          key="$a.id"
          :x="$posicoes[$a.indice]"
          rotulo="$a.rotulo"
          indice="$a.indice"
          :selecionada="$a.indice === $selecionada"
          :focada="$zona && $a.indice === $selecionada"
          :zona="$zona"
          :pressionado="$pressionado && $zona && $a.indice === $selecionada"
          :alpha.transition="{value: $aberta && $a.indice < $selecionada ? 0 : 1, duration: $duracaoColuna}"
        />
      </Element>
    </Element>
  `,
  props: {
    selecionada: 0,
    /** foco nas abas */
    zona: false,
    /** OK apertado com o foco nas abas */
    pressionado: false,
    /** coluna aberta: os peeks da esquerda somem */
    aberta: false,
    /** deslize do trilho (0 com a tecla segurada) */
    duracao: 180,
    duracaoColuna: 280,
    ...propsRevelacao,
  },
  state() {
    return {
      abas,
      /** x de cada aba dentro do trilho */
      posicoes: abas.map(() => 0),
      larguraTotal: 0,
      /** todas as abas medidas (a fonte chegou) */
      pronta: false,
      parte: 'abas',
    }
  },
  computed: {
    ...computedRevelacao,
    trilhoX() {
      if (this.larguraTotal <= CABE) return PALCO_X
      return PALCO_X - this.posicoes[this.selecionada]
    },
  },
  watch: {
    ...watchRevelacao,
  },
  hooks: {
    init() {
      const larguras: number[] = []
      let medidas = 0
      this.$listen('abaMedida', (m: { indice: number; largura: number }) => {
        if (larguras[m.indice] === undefined) medidas++
        larguras[m.indice] = m.largura + PADDING
        if (medidas < abas.length) return
        // Todas medidas: calcula as posições de uma vez. `pronta` vem depois das posições,
        // para o 1º posicionamento do trilho ser na hora (duração 0), sem deslizar.
        const posicoes: number[] = []
        let x = 0
        for (let i = 0; i < larguras.length; i++) {
          posicoes.push(x)
          x += larguras[i] + VAO
        }
        this.posicoes = posicoes
        this.larguraTotal = x - VAO
        this.pronta = true
      })
    },
  },
})
