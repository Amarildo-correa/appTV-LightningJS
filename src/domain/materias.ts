/**
 * Processamento das matérias (docs/spec.md §4). Funções puras: rodam uma vez, ao
 * carregar, e nunca dentro de um tratamento de tecla.
 */
import { ABAS, ABA_TODAS, EDITORIAS, POR_LINHA } from './catalogo.ts'
import { tempoRelativo } from './tempo.ts'
import type { CartaoVisao, Linha, Materia } from './tipos.ts'

/**
 * Junta os feeds (já em ordem de prioridade): descarta itens sem título ou sem id,
 * remove duplicados pelo id (fica a 1ª ocorrência, logo a editoria de maior prioridade) e
 * ordena do mais recente para o mais antigo. Itens sem imagem ficam.
 *
 */
export function juntarFeeds(feeds: Materia[][]): Materia[] {
  const vistos: Record<string, true> = {}
  const todas: Materia[] = []
  for (let f = 0; f < feeds.length; f++) {
    const itens = feeds[f]
    for (let i = 0; i < itens.length; i++) {
      const m = itens[i]
      if (!m.titulo || !m.id || vistos[m.id] === true) continue
      vistos[m.id] = true
      todas.push(m)
    }
  }
  // Data inválida vai para o fim, sem quebrar a ordenação.
  const chave = (m: Materia) => (isFinite(m.data) ? m.data : -Infinity)
  return todas.sort((a, b) => chave(b) - chave(a))
}

/**
 * Linhas de tamanho fixo (POR_LINHA); uma sobra final com menos de 3 entra na anterior.
 * `prefixo` é o prefixo do id das linhas (a aba).
 */
export function montarLinhas<T extends { id: string }>(itens: T[], prefixo: string): Linha<T>[] {
  const grupos: T[][] = []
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
 */
export function materiasPorAba(todas: Materia[]): Record<string, Materia[]> {
  const porAba: Record<string, Materia[]> = {}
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
 */
export const rotuloEditoria = (editoria: string): string =>
  EDITORIAS[editoria] ? EDITORIAS[editoria].toUpperCase() : ''

/**
 * Texto pronto para desenhar um cartão, calculado uma vez por aba (não a cada cartão
 * montado): o trilho usa elementos simples, sem um componente com computed por cartão.
 * Na aba "Últimas" a linha de apoio mostra a editoria; dentro de uma editoria, só o tempo.
 */
export function paraCartao(m: Materia, comEditoria: boolean, agora?: number): CartaoVisao {
  const editoria = comEditoria ? rotuloEditoria(m.editoria) : ''
  const tempo = tempoRelativo(m.data, agora)
  return {
    id: m.id,
    titulo: m.titulo,
    tituloFoco: '[u]' + m.titulo + '[/u]',
    editoria,
    apoio: editoria !== '' && tempo !== '' ? ' | ' + tempo : tempo,
    imagem: m.imagem,
  }
}
