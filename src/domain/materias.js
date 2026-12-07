/**
 * Processamento das matérias (docs/spec.md §4). Funções puras: rodam uma vez, ao
 * carregar, e nunca dentro de um tratamento de tecla.
 */
import { ABAS, ABA_TODAS, EDITORIAS, POR_LINHA } from './catalogo.js'

/**
 * @typedef {Object} Materia
 * @property {string} titulo
 * @property {string} link - identidade da matéria (chave dos for-loops)
 * @property {string} imagem - URL da foto, ou '' se não houver
 * @property {number} data - publicação em ms (epoch); NaN se inválida
 * @property {string} editoria - id do feed de origem
 */

/**
 * @typedef {Object} Linha
 * @property {string} id - único por aba (chave do for-loop de linhas)
 * @property {Materia[]} itens
 * @property {number} indice - cartão em foco, lembrado ao sair e voltar
 */

/**
 * Junta os feeds (já em ordem de prioridade): descarta itens sem título, remove
 * duplicados por link (fica a 1ª ocorrência, logo a editoria de maior prioridade) e
 * ordena do mais recente para o mais antigo. Itens sem imagem ficam.
 *
 * @param {Materia[][]} feeds
 * @returns {Materia[]}
 */
export function juntarFeeds(feeds) {
  /** @type {Record<string, true>} */
  const vistos = {}
  /** @type {Materia[]} */
  const todas = []
  for (let f = 0; f < feeds.length; f++) {
    const itens = feeds[f]
    for (let i = 0; i < itens.length; i++) {
      const m = itens[i]
      if (!m.titulo || vistos[m.link] === true) continue
      vistos[m.link] = true
      todas.push(m)
    }
  }
  // Data inválida vai para o fim, sem quebrar a ordenação.
  const chave = (/** @type {Materia} */ m) => (isFinite(m.data) ? m.data : -Infinity)
  return todas.sort((a, b) => chave(b) - chave(a))
}

/**
 * Linhas de tamanho fixo (POR_LINHA); uma sobra final com menos de 3 entra na anterior.
 *
 * @param {Materia[]} itens
 * @param {string} prefixo - prefixo do id das linhas (a aba)
 * @returns {Linha[]}
 */
export function montarLinhas(itens, prefixo) {
  /** @type {Materia[][]} */
  const grupos = []
  for (let i = 0; i < itens.length; i += POR_LINHA) {
    const grupo = itens.slice(i, i + POR_LINHA)
    if (grupo.length < 3 && grupos.length > 0) {
      grupos[grupos.length - 1] = grupos[grupos.length - 1].concat(grupo)
      break
    }
    grupos.push(grupo)
  }
  return grupos.map((g, n) => ({ id: `${prefixo}-${n}`, itens: g, indice: 0 }))
}

/**
 * Matérias de cada aba: "Últimas" mostra tudo; cada editoria só as dela. Itens que só
 * vieram de `ultimasnoticias` aparecem apenas em "Últimas".
 *
 * @param {Materia[]} todas
 * @returns {Record<string, Materia[]>}
 */
export function materiasPorAba(todas) {
  /** @type {Record<string, Materia[]>} */
  const porAba = {}
  for (let a = 0; a < ABAS.length; a++) porAba[ABAS[a].id] = []
  porAba[ABA_TODAS] = todas
  for (let i = 0; i < todas.length; i++) {
    const lista = porAba[todas[i].editoria]
    if (lista !== undefined && todas[i].editoria !== ABA_TODAS) lista.push(todas[i])
  }
  return porAba
}

/**
 * Rótulo da editoria para a linha de apoio, em maiúsculas. Vazio para itens que só
 * vieram de `ultimasnoticias` (sem editoria própria).
 * @param {string} editoria
 */
export const rotuloEditoria = (editoria) =>
  EDITORIAS[editoria] ? EDITORIAS[editoria].toUpperCase() : ''
