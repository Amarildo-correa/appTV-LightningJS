import Blits from '@lightningjs/blits'

/**
 * Recado (design-system §5.6): faixa clara no canto inferior direito, dentro da área
 * segura (canto em 1824,1026), padding 20×32, fundo `tinta` e texto `fundo` (15,7:1).
 * Aparece e some com alpha em 200 ms. O tempo na tela fica com a página.
 *
 * A faixa não é a raiz do template: a raiz de um componente vira o "wrapper" do nó do
 * componente, e a cor e o alpha dela não eram aplicados.
 */
export default Blits.Component('Recado', {
  template: `
    <Element>
    <Element
      x="1824"
      y="1026"
      :w="$largura + 64"
      :h="$altura + 40"
      mount="{x: 1, y: 1}"
      color="$$theme.get('cor.tinta')"
      :alpha.transition="{value: $visivel ? 1 : 0, duration: $duracao}"
    >
      <Text
        :content="$texto"
        font="$$theme.get('fonte.semi')"
        size="28"
        lineheight="36"
        x="32"
        y="20"
        color="$$theme.get('cor.fundo')"
        @loaded="$medir"
      />
    </Element>
    </Element>
  `,
  props: {
    texto: '',
    visivel: false,
    duracao: 200,
  },
  state() {
    return {
      largura: 0,
      altura: 36,
    }
  },
  methods: {
    /** @param {{w: number, h: number}} dimensoes */
    medir(dimensoes) {
      if (!(dimensoes.w > 0)) return
      this.largura = dimensoes.w
      this.altura = dimensoes.h
    },
  },
})
