import Blits from '@lightningjs/blits'

import type { BotaoTela } from '../../domain/tipos.ts'

import ItemNavegacao from '../navegacao/ItemNavegacao.ts'
import { tela } from '../../theme/tokens.ts'

/**
 * Tela de um destino da coluna (catalogo.ts, `NAV[].tela`): o título na posição das abas e os
 * botões em coluna. Cada botão é um `ItemNavegacao` (ícone + rótulo + traço), o mesmo da
 * coluna, do menu de contexto e do Voltar da matéria, sempre com o rótulo visível.
 *
 * A página monta uma tela por destino, uma vez, e troca só o `:show`: focar outro item da
 * coluna (até com a tecla segurada) não refaz o layout de texto nem carrega textura.
 * O foco vem por props, decidido pela página (domain/navegacao.ts, zona `destino`).
 */
export default Blits.Component('TelaDestino', {
  components: {
    ItemNavegacao,
  },
  template: `
    <Element>
      <Text
        :content="$titulo"
        font="$$theme.get('fonte.negrito')"
        size="$$theme.get('tela.titulo.tamanho')"
        lineheight="$$theme.get('tela.titulo.altura')"
        x="$$theme.get('tela.tituloX')"
        y="$$theme.get('tela.tituloY')"
        color="$$theme.get('cor.tinta')"
      />
      <ItemNavegacao
        :for="(botao, index) in $botoes"
        key="$botao.id"
        x="$$theme.get('tela.botaoX')"
        :y="$botaoY + $index * $passo"
        item="$botao"
        :focado="$ativa && $index === $foco"
        :aberta="true"
        :pressionado="$pressionado && $ativa && $index === $foco"
        :duracao="0"
      />
    </Element>
  `,
  props: {
    titulo: '',
    botoes: [] as BotaoTela[],
    /** botão em foco (a memória de foco deste destino) */
    foco: 0,
    /** foco do controle nesta tela (zona `destino`) */
    ativa: false,
    /** OK apertado com o foco nesta tela */
    pressionado: false,
  },
  state() {
    return {
      botaoY: tela.botaoY,
      passo: tela.passo,
    }
  },
})
