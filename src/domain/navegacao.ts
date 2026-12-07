/**
 * Máquina de estados do foco (docs/spec.md §3). Função pura: recebe o estado e a tecla
 * e devolve o próximo estado e um efeito opcional. A página aplica o resultado; nenhum
 * componente decide o foco por conta própria.
 *
 * Há sempre um item com foco, em uma de três zonas: `nav`, `abas` ou `cartoes`.
 */

import type { ContextoFoco, Efeito, EstadoFoco, Tecla } from './tipos.ts'

export const AVISO_LEITURA = 'Leitura da matéria: fora desta prévia'
export const avisoDestino = (rotulo: string): string => `${rotulo}: tela fora desta prévia`

export const estadoInicial = (abaInicial: number, navInicio: number): EstadoFoco => ({
  zona: 'cartoes',
  zonaAnterior: 'cartoes',
  navIndice: navInicio,
  abaIndice: abaInicial,
  abaSel: abaInicial,
  linhaAtiva: 0,
  indices: [],
})

const entrarNav = (e: EstadoFoco): EstadoFoco => ({ ...e, zonaAnterior: e.zona, zona: 'nav' })

export function proximoFoco(
  e: EstadoFoco,
  tecla: Tecla,
  ctx: ContextoFoco
): { estado: EstadoFoco; efeito: Efeito } {
  const numLinhas = ctx.tamanhos.length
  let efeito: Efeito = null
  let s: EstadoFoco = e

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
      efeito = { tipo: 'avisar', texto: AVISO_LEITURA }
    } else if (tecla === 'back') {
      // Volta ao topo: abas, na aba selecionada, e a linha 0.
      s = { ...e, zona: 'abas', abaIndice: e.abaSel, linhaAtiva: 0 }
    }
  } else if (e.zona === 'abas') {
    if (tecla === 'right') {
      s = { ...e, abaIndice: Math.min(e.abaIndice + 1, ctx.numAbas - 1) }
    } else if (tecla === 'left') {
      s = e.abaIndice === 0 ? entrarNav(e) : { ...e, abaIndice: e.abaIndice - 1 }
    } else if (tecla === 'down') {
      if (numLinhas > 0) s = { ...e, zona: 'cartoes' }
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
    } else if (tecla === 'right' || tecla === 'enter') {
      // Só o Início tem o que focar no palco; nos outros destinos o foco fica na coluna.
      if (e.navIndice === ctx.navInicio) s = { ...e, zona: e.zonaAnterior }
      else efeito = { tipo: 'avisar', texto: avisoDestino(ctx.nav[e.navIndice].rotulo) }
    }
  }

  return { estado: s, efeito }
}

function comIndice(e: EstadoFoco, linha: number, indice: number): EstadoFoco {
  const indices = e.indices.slice()
  indices[linha] = Math.max(0, indice)
  return { ...e, indices }
}
