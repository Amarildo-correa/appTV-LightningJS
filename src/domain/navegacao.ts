/**
 * Máquina de estados do foco (docs/spec.md §3). Função pura: recebe o estado e a tecla
 * e devolve o próximo estado e um efeito opcional. A página aplica o resultado; nenhum
 * componente decide o foco por conta própria.
 *
 * Há sempre um item com foco, em uma de cinco zonas: `nav`, `abas`, `cartoes`, `contexto`
 * (menu de contexto do cartão, aberto pelo OK segurado) ou `destino` (botões da tela de um
 * destino da coluna, declarada em catalogo.ts).
 *
 * Modelo do YouTube TV: a coluna é fixa e focar um item já troca o conteúdo do palco; →, OK
 * ou ☰ entram no conteúdo do destino com o foco que ele lembra (no Início: linha, cartão e
 * zona; nas telas: `focoTela`); ← no 1º item e Voltar devolvem à coluna. Voltar ao conteúdo
 * só restaura o estado guardado, sem recalcular o foco nem mover o conteúdo.
 */

import type { ContextoFoco, Efeito, EstadoFoco, Tecla, ZonaInicio } from './tipos.ts'

export const avisoAcao = (rotulo: string): string => `${rotulo}: ação fora desta prévia`

export const estadoInicial = (abaInicial: number, navInicio: number): EstadoFoco => ({
  zona: 'cartoes',
  zonaAnterior: 'cartoes',
  navIndice: navInicio,
  focoTela: [],
  abaIndice: abaInicial,
  abaSel: abaInicial,
  linhaAtiva: 0,
  indices: [],
  acaoIndice: 0,
})

/**
 * Abre a coluna. Saindo do Início, lembra a zona (do menu de contexto, os cartões); saindo de
 * uma tela de destino, a memória do Início fica como estava.
 */
const entrarNav = (e: EstadoFoco): EstadoFoco => {
  let zonaAnterior: ZonaInicio = e.zonaAnterior
  if (e.zona === 'abas') zonaAnterior = 'abas'
  else if (e.zona === 'cartoes' || e.zona === 'contexto') zonaAnterior = 'cartoes'
  return { ...e, zonaAnterior, zona: 'nav' }
}

/**
 * Fecha a coluna e entra no conteúdo do destino em foco, restaurando o foco dele.
 * `ok`: no Início, o OK vai sempre aos cartões (o último em foco); → e ☰ voltam à zona
 * anterior (abas ou cartões). Destino sem o que focar: o foco fica na coluna.
 */
function entrarConteudo(e: EstadoFoco, ctx: ContextoFoco, ok: boolean): EstadoFoco {
  if (e.navIndice === ctx.navInicio) {
    if (ok && ctx.tamanhos.length > 0) return { ...e, zona: 'cartoes' }
    return { ...e, zona: e.zonaAnterior }
  }
  const tela = ctx.telas[e.navIndice]
  return tela && tela.botoes.length > 0 ? { ...e, zona: 'destino' } : e
}

export function proximoFoco(
  e: EstadoFoco,
  tecla: Tecla,
  ctx: ContextoFoco
): { estado: EstadoFoco; efeito: Efeito } {
  const numLinhas = ctx.tamanhos.length
  let efeito: Efeito = null
  let s: EstadoFoco = e

  // ☰ fora da coluna: abre a coluna, de qualquer zona.
  if (tecla === 'menu' && e.zona !== 'nav') return { estado: entrarNav(e), efeito }

  if (e.zona === 'cartoes') {
    const indice = e.indices[e.linhaAtiva] || 0
    const tamanho = ctx.tamanhos[e.linhaAtiva] || 0
    if (tecla === 'right') {
      s = comIndice(e, e.linhaAtiva, Math.min(indice + 1, tamanho - 1))
    } else if (tecla === 'left') {
      s = indice === 0 ? entrarNav(e) : comIndice(e, e.linhaAtiva, indice - 1)
    } else if (tecla === 'down') {
      s = { ...e, linhaAtiva: Math.min(e.linhaAtiva + 1, numLinhas - 1) }
    } else if (tecla === 'up') {
      s =
        e.linhaAtiva === 0
          ? { ...e, zona: 'abas', abaIndice: e.abaSel }
          : { ...e, linhaAtiva: e.linhaAtiva - 1 }
    } else if (tecla === 'enter') {
      efeito = { tipo: 'abrir' }
    } else if (tecla === 'segurar') {
      // OK segurado: menu de contexto do cartão, com o foco na 1ª ação (Ler).
      if (ctx.acoes.length > 0) s = { ...e, zona: 'contexto', acaoIndice: 0 }
    } else if (tecla === 'back') {
      // Volta ao topo: abas, na aba selecionada, e a linha 0.
      s = { ...e, zona: 'abas', abaIndice: e.abaSel, linhaAtiva: 0 }
    }
  } else if (e.zona === 'contexto') {
    if (tecla === 'down') {
      s = { ...e, acaoIndice: Math.min(e.acaoIndice + 1, ctx.acoes.length - 1) }
    } else if (tecla === 'up') {
      s = { ...e, acaoIndice: Math.max(e.acaoIndice - 1, 0) }
    } else if (tecla === 'enter') {
      // O menu fecha com qualquer ação; o foco volta ao mesmo cartão.
      s = { ...e, zona: 'cartoes' }
      efeito =
        e.acaoIndice === 0
          ? { tipo: 'abrir' }
          : { tipo: 'avisar', texto: avisoAcao(ctx.acoes[e.acaoIndice].rotulo) }
    } else if (tecla === 'back' || tecla === 'left') {
      s = { ...e, zona: 'cartoes' }
    }
  } else if (e.zona === 'abas') {
    if (tecla === 'right') {
      s = { ...e, abaIndice: Math.min(e.abaIndice + 1, ctx.numAbas - 1) }
    } else if (tecla === 'left') {
      s = e.abaIndice === 0 ? entrarNav(e) : { ...e, abaIndice: e.abaIndice - 1 }
    } else if (tecla === 'down') {
      if (numLinhas > 0) s = { ...e, zona: 'cartoes' }
    } else if (tecla === 'enter') {
      // OK numa aba: o foco vai ao 1º cartão da aba (a seleção não muda).
      if (numLinhas > 0) s = primeiroCartao(e)
    } else if (tecla === 'back') {
      s = entrarNav(e)
    }
    // Nas abas o foco é a seleção: trocar o foco troca as linhas, sem OK.
    if (s.zona === 'abas' && s.abaIndice !== s.abaSel) {
      s = { ...s, abaSel: s.abaIndice, linhaAtiva: 0, indices: [] }
      efeito = { tipo: 'aba', indice: s.abaSel }
    }
  } else if (e.zona === 'destino') {
    // Botões da tela em coluna: ↑/↓ escolhem, OK aciona, ← e Voltar devolvem à coluna.
    const tela = ctx.telas[e.navIndice]
    const total = tela ? tela.botoes.length : 0
    const foco = Math.min(e.focoTela[e.navIndice] || 0, Math.max(total - 1, 0))
    if (tecla === 'down') {
      s = comFocoTela(e, Math.min(foco + 1, total - 1))
    } else if (tecla === 'up') {
      s = comFocoTela(e, foco - 1)
    } else if (tecla === 'left' || tecla === 'back') {
      s = entrarNav(e)
    } else if (tecla === 'enter' && tela && tela.botoes[foco]) {
      efeito = { tipo: 'avisar', texto: tela.botoes[foco].aviso }
    }
  } else if (e.zona === 'nav') {
    if (tecla === 'down') {
      s = { ...e, navIndice: Math.min(e.navIndice + 1, ctx.nav.length - 1) }
    } else if (tecla === 'up') {
      s = { ...e, navIndice: Math.max(e.navIndice - 1, 0) }
    } else if (tecla === 'enter' || tecla === 'right' || tecla === 'menu') {
      // OK, → e ☰ fecham a coluna e devolvem o foco ao conteúdo do destino em foco.
      s = entrarConteudo(e, ctx, tecla === 'enter')
    }
  }

  return { estado: s, efeito }
}

/** Foco no 1º cartão da 1ª linha (zona `cartoes`). */
function primeiroCartao(e: EstadoFoco): EstadoFoco {
  return comIndice({ ...e, zona: 'cartoes', linhaAtiva: 0 }, 0, 0)
}

function comIndice(e: EstadoFoco, linha: number, indice: number): EstadoFoco {
  const indices = e.indices.slice()
  indices[linha] = Math.max(0, indice)
  return { ...e, indices }
}

/** Botão em foco na tela do destino atual (a memória de foco daquele destino). */
function comFocoTela(e: EstadoFoco, foco: number): EstadoFoco {
  const focoTela = e.focoTela.slice()
  focoTela[e.navIndice] = Math.max(0, foco)
  return { ...e, focoTela }
}
