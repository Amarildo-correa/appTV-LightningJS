import Blits from '@lightningjs/blits'

import { computedRevelacao, propsRevelacao, watchRevelacao } from '../../app/revelacao.ts'

/**
 * Logo no topo da coluna (design-system §5.2). Só visual, não recebe foco.
 * Fechada: só a marca (TV de 40×40 em 112,166). Aberta: o nome "READ on TV" aparece
 * em duas linhas, crescendo para o espaço livre acima da marca, que não muda.
 *
 *   READ          ← topo das maiúsculas na margem segura (y=54)
 *   ▭ on TV       ← linha de base = base da marca (y=206); 14 px marca→on, 24 px on→TV
 *
 * As posições verticais dos textos (`y`) compensam o espaço acima das maiúsculas na caixa
 * de linha da Inter (calibradas por screenshot contra a maquete): READ em y=42, on TV em y=132.
 *
 * A marca entra na revelação da moldura (app/revelacao.ts): sem esqueleto, aparece junto com
 * a coluna e as abas (alpha 0,001 até lá, para a textura carregar).
 */

export default Blits.Component('Logo', {
  template: `
    <Element>
      <Element
        src="icons/marca.svg"
        x="112"
        y="166"
        w="40"
        h="40"
        :alpha="$revelada ? 1 : 0.001"
        @loaded="$marcaCarregou"
        @error="$marcaCarregou"
      />
      <Element :alpha.transition="{value: $aberta ? 1 : $larguraOn > 0 ? 0 : 0.001, duration: $duracao}">
        <Text
          content="READ"
          font="$$theme.get('fonte.negrito')"
          size="86"
          lineheight="86"
          letterspacing="-1.72"
          x="112"
          y="42"
          color="$$theme.get('cor.tinta')"
        />
        <Text
          content="on"
          font="$$theme.get('fonte.negrito')"
          size="86"
          lineheight="86"
          letterspacing="-1.72"
          x="166"
          y="132"
          color="$$theme.get('cor.roxo')"
          @loaded="$medirOn"
        />
        <Text
          content="TV"
          font="$$theme.get('fonte.negrito')"
          size="86"
          lineheight="86"
          letterspacing="-1.72"
          :x="166 + $larguraOn + 24"
          y="132"
          color="$$theme.get('cor.tinta')"
        />
      </Element>
    </Element>
  `,
  props: {
    aberta: false,
    duracao: 280,
    ...propsRevelacao,
  },
  state() {
    return {
      larguraOn: 0,
      /** marca carregada (ou falhou) */
      pronta: false,
      parte: 'logo',
    }
  },
  computed: {
    ...computedRevelacao,
  },
  watch: {
    ...watchRevelacao,
  },
  methods: {
    marcaCarregou() {
      if (!this.pronta) this.pronta = true
    },
    medirOn(dimensoes: { w: number }) {
      if (dimensoes.w > 0) this.larguraOn = dimensoes.w
    },
  },
})
