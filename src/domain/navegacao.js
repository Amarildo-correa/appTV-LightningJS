/**
 * Máquina de estados do foco (docs/spec.md §3). Função pura: recebe o estado e a tecla
 * e devolve o próximo estado e um efeito opcional. A página aplica o resultado; nenhum
 * componente decide o foco por conta própria.
 *
 * Há sempre um item com foco, em uma de três zonas: `nav`, `abas` ou `cartoes`.
 */

/** @typedef {'nav'|'abas'|'cartoes'} Zona */
/** @typedef {'left'|'right'|'up'|'down'|'enter'|'back'} Tecla */

/**
 * @typedef {Object} EstadoFoco
 * @property {Zona} zona
 * @property {Zona} zonaAnterior - zona de onde se entrou na coluna (para voltar)
 * @property {number} navIndice - item da coluna em foco = destino atual
 * @property {number} abaIndice - aba em foco
 * @property {number} abaSel - aba selecionada (conteúdo na tela)
 * @property {number} linhaAtiva
 * @property {number[]} indices - cartão em foco de cada linha
 */

/**
 * @typedef {Object} Contexto
 * @property {number[]} tamanhos - quantos cartões tem cada linha da aba atual
 * @property {number} numAbas
 * @property {{rotulo: string}[]} nav
 * @property {number} navInicio
 */

/**
 * @typedef {{tipo: 'avisar', texto: string} | {tipo: 'aba', indice: number} | null} Efeito
 */

export const AVISO_LEITURA = 'Leitura da matéria: fora desta prévia'
/** @param {string} rotulo */
export const avisoDestino = (rotulo) => `${rotulo}: tela fora desta prévia`

/**
 * @param {number} abaInicial
 * @param {number} navInicio
 * @returns {EstadoFoco}
 */
export const estadoInicial = (abaInicial, navInicio) => ({
  zona: 'cartoes',
  zonaAnterior: 'cartoes',
  navIndice: navInicio,
  abaIndice: abaInicial,
  abaSel: abaInicial,
  linhaAtiva: 0,
  indices: [],
})

/**
 * @param {EstadoFoco} e
 * @returns {EstadoFoco}
 */
const entrarNav = (e) => ({ ...e, zonaAnterior: e.zona, zona: 'nav' })

/**
 * @param {EstadoFoco} e
 * @param {Tecla} tecla
 * @param {Contexto} ctx
 * @returns {{estado: EstadoFoco, efeito: Efeito}}
 */
export function proximoFoco(e, tecla, ctx) {
  const numLinhas = ctx.tamanhos.length
  /** @type {Efeito} */
  let efeito = null
  let s = e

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

/**
 * @param {EstadoFoco} e
 * @param {number} linha
 * @param {number} indice
 * @returns {EstadoFoco}
 */
function comIndice(e, linha, indice) {
  const indices = e.indices.slice()
  indices[linha] = Math.max(0, indice)
  return { ...e, indices }
}
