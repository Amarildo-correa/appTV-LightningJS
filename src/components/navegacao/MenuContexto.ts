import Blits from '@lightningjs/blits'

import ItemNavegacao from './ItemNavegacao.ts'
import { ACOES_CARTAO } from '../../domain/catalogo.ts'
import { veuAlpha } from '../../theme/tokens.ts'

/**
 * Menu de contexto do cartão (OK segurado, docs/teclas-youtube-tv.md): painel de 480 px que
 * entra pela direita, com o título da matéria e as ações em coluna (Ler, Salvar, Ocultar).
 * Cada ação é um `ItemNavegacao`, o mesmo botão da coluna de navegação e do Voltar da
 * matéria (ícone + rótulo + traço), sempre no estado "aberta" (rótulo visível).
 *
 * Espelho da coluna de navegação: ações a partir de y=348, passo 84, a 96 px da borda
 * (x = 480 − 96 − 320 = 64). O título fica alinhado ao ícone (x = 64 + 20).
 * O véu escurece o palco atrás; a página decide o foco e passa por props.
 *
 * Fechado, o painel fica fora da tela (x = 1920) em vez de alpha 0: o texto só faz layout
 * com o pai visível, e assim o título e os rótulos já estão prontos quando o painel entra.
 */
export default Blits.Component('MenuContexto', {
  components: {
    ItemNavegacao,
  },
  template: `
    <Element w="1920" h="1080">
      <Element
        w="1920"
        h="1080"
        color="$$theme.get('cor.veu')"
        :alpha.transition="{value: $aberto ? $veu : 0, duration: $duracao}"
      />
      <Element
        :x.transition="{value: $aberto ? 1440 : 1920, duration: $duracao, easing: 'ease-out'}"
        w="480"
        h="1080"
        color="$$theme.get('cor.painel')"
      >
        <Text
          :content="$titulo"
          font="$$theme.get('fonte.semi')"
          size="30"
          lineheight="40"
          maxwidth="348"
          maxlines="4"
          x="84"
          y="150"
          color="$$theme.get('cor.tinta')"
        />
        <ItemNavegacao
          :for="(acao, index) in $acoes"
          key="$acao.id"
          x="64"
          :y="348 + $index * 84"
          item="$acao"
          :focado="$aberto && $index === $ativo"
          :aberta="true"
          :pressionado="$pressionado && $aberto && $index === $ativo"
          :duracao="0"
        />
      </Element>
    </Element>
  `,
  props: {
    aberto: false,
    /** índice da ação em foco em ACOES_CARTAO */
    ativo: 0,
    /** título do cartão de onde o menu foi aberto */
    titulo: '',
    /** OK apertado com o foco no menu */
    pressionado: false,
    /** entrada e saída do painel, em ms (0 com movimento reduzido) */
    duracao: 280,
  },
  state() {
    return {
      acoes: ACOES_CARTAO,
      veu: veuAlpha,
    }
  },
})
