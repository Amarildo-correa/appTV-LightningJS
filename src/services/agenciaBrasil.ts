/**
 * Leitura dos feeds RSS da Agência Brasil (docs/spec.md §4).
 * O servidor responde com `Access-Control-Allow-Origin: *`, tanto para o RSS quanto
 * para as imagens; sem isso nem o fetch nem a textura WebGL funcionariam.
 */
import { FEEDS, urlDoFeed } from '../domain/catalogo.ts'
import { juntarFeeds } from '../domain/materias.ts'
import type { Materia } from '../domain/tipos.ts'

/** Tempo máximo por feed. Feito com Promise.race: AbortController só existe no Chrome 66+. */
const TEMPO_LIMITE_MS = 15000

/**
 * Converte o XML de um feed em matérias.
 */
export function lerXml(xml: string, feed: string): Materia[] {
  const doc = new DOMParser().parseFromString(xml, 'application/xml')
  const itens = doc.getElementsByTagName('item')
  const materias: Materia[] = []
  for (let i = 0; i < itens.length; i++) {
    const it = itens[i]
    materias.push({
      titulo: limparTitulo(texto(it, 'title')),
      id: idDoGuid(texto(it, 'guid')),
      imagem: texto(it, 'imagem-destaque'),
      data: Date.parse(texto(it, 'pubDate')),
      editoria: feed,
    })
  }
  return materias
}

/** Texto de um campo do item, ou '' se faltar: os campos do XML externo são validados aqui. */
function texto(el: Element, tag: string): string {
  const filho = el.getElementsByTagName(tag)[0]
  return filho && filho.textContent ? filho.textContent.trim() : ''
}

/** "1711481 at https://agenciabrasil.ebc.com.br" → "1711481"; '' se não houver número. */
export function idDoGuid(guid: string): string {
  const n = /^\d+/.exec(guid)
  return n ? n[0] : ''
}

/**
 * Colchetes viram parênteses: o título em foco usa Rich Text ([u]…[/u]) para o
 * sublinhado, e um colchete no título seria lido como marcação.
 */
const limparTitulo = (t: string): string =>
  t.replace(/\[/g, '(').replace(/\]/g, ')').replace(/\s+/g, ' ')

async function lerFeed(feed: string): Promise<Materia[]> {
  const pedido = fetch(urlDoFeed(feed)).then((r) => {
    if (!r.ok) throw new Error('HTTP ' + r.status)
    return r.text()
  })
  const limite = new Promise<never>((_, rejeitar) =>
    setTimeout(() => rejeitar(new Error('tempo esgotado')), TEMPO_LIMITE_MS)
  )
  return lerXml(await Promise.race([pedido, limite]), feed)
}

/** Carga em curso ou concluída: o Início e a matéria aberta por link usam a mesma. */
let carga: Promise<Materia[]> | null = null

/**
 * Matérias de todos os feeds, pedidas uma vez por sessão. Se a carga falhar, a próxima
 * chamada tenta de novo.
 */
export function carregarMaterias(): Promise<Materia[]> {
  if (!carga) {
    carga = pedirFeeds()
    carga.catch(() => {
      carga = null
    })
  }
  return carga
}

/** Matéria pelo id do guid, ou null se não estiver nos feeds (ex.: link antigo). */
export function buscarMateria(id: string): Promise<Materia | null> {
  return carregarMaterias().then((todas) => {
    for (let i = 0; i < todas.length; i++) if (todas[i].id === id) return todas[i]
    return null
  })
}

/**
 * Pede os 12 feeds em paralelo; um feed que falha é ignorado. Sem Promise.allSettled
 * (Chrome 76+): cada pedido já trata o próprio erro.
 */
async function pedirFeeds(): Promise<Materia[]> {
  const erros: string[] = []
  const feeds = await Promise.all(
    FEEDS.map((f) =>
      lerFeed(f).catch((e: unknown) => {
        erros.push(e instanceof Error ? e.message : String(e))
        return [] as Materia[]
      })
    )
  )
  const materias = juntarFeeds(feeds)
  if (materias.length === 0) throw new Error(erros[0] || 'nenhuma matéria')
  return materias
}
