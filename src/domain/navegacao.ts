/**
 * Máquina de estados do foco (docs/spec.md §3). Função pura: recebe o estado e a tecla
 * e devolve o próximo estado e um efeito opcional. A página aplica o resultado; nenhum
 * componente decide o foco por conta própria.
 *
 * Há sempre um item com foco, em uma de quatro zonas: `nav`, `abas`, `cartoes` ou
 * `contexto` (menu de contexto do cartão, aberto pelo OK segurado).
 */

import type { ContextoFoco, Efeito, EstadoFoco, Tecla, Zona } from './tipos.ts'

export const avisoDestino = (rotulo: string): string => `${rotulo}: tela fora desta prévia`

export const avisoAcao = (rotulo: string): string => `${rotulo}: ação fora desta prévia`

export const estadoInicial = (abaInicial: number, navInicio: number): EstadoFoco => ({
  zona: 'cartoes',
  zonaAnterior: 'cartoes',
  navIndice: navInicio,
  abaIndice: abaInicial,
  abaSel: abaInicial,
  linhaAtiva: 0,
  indices: [],
  acaoIndice: 0,
})

/** Abre a coluna lembrando de onde veio (do menu de contexto, volta aos cartões). */
const entrarNav = (e: EstadoFoco): EstadoFoco => {
  const anterior: Zona = e.zona === 'contexto' ? 'cartoes' : e.zona
  return { ...e, zonaAnterior: anterior, zona: 'nav' }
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
  } else if (e.zona === 'nav') {
    if (tecla === 'down') {
      s = { ...e, navIndice: Math.min(e.navIndice + 1, ctx.nav.length - 1) }
    } else if (tecla === 'up') {
      s = { ...e, navIndice: Math.max(e.navIndice - 1, 0) }
    } else if (tecla === 'enter' && e.navIndice === ctx.navInicio) {
      // OK no Início: a coluna fecha e o foco vai ao 1º cartão (sem linhas, volta de onde veio).
      s = numLinhas > 0 ? primeiroCartao(e) : { ...e, zona: e.zonaAnterior }
    } else if (tecla === 'right' || tecla === 'enter') {
      // Só o Início tem o que focar no palco; nos outros destinos o foco fica na coluna.
      if (e.navIndice === ctx.navInicio) s = { ...e, zona: e.zonaAnterior }
      else efeito = { tipo: 'avisar', texto: avisoDestino(ctx.nav[e.navIndice].rotulo) }
    } else if (tecla === 'menu') {
      // ☰ com a coluna aberta fecha a coluna (no Início); em outro destino, fica nela.
      if (e.navIndice === ctx.navInicio) s = { ...e, zona: e.zonaAnterior }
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
