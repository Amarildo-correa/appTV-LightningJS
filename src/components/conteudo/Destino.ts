import Blits from '@lightningjs/blits'

import Esqueleto from './Esqueleto.ts'

/**
 * Tela provisória dos destinos da coluna fora do Início (design-system §5.4.1): rótulo do
 * item na posição das abas (o texto alinha com o da 1ª aba) e o esqueleto em y=150.
 * Nada aqui recebe foco.
 */
export default Blits.Component('Destino', {
  components: {
    Esqueleto,
  },
  template: `
    <Element>
      <Text
        :content="$rotulo"
        font="$$theme.get('fonte.semi')"
        size="30"
        lineheight="56"
        x="28"
        y="54"
        color="$$theme.get('cor.tinta')"
      />
      <Esqueleto y="150" />
    </Element>
  `,
  props: {
    rotulo: '',
  },
})
