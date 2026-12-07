/**
 * Leitura dos feeds RSS da Agência Brasil (docs/spec.md §4).
 * O servidor responde com `Access-Control-Allow-Origin: *`, tanto para o RSS quanto
 * para as imagens; sem isso nem o fetch nem a textura WebGL funcionariam.
 */
import { FEEDS, urlDoFeed } from '../domain/catalogo.js'
import { juntarFeeds } from '../domain/materias.js'

/** Tempo máximo por feed. Feito com Promise.race: AbortController só existe no Chrome 66+. */
const TEMPO_LIMITE_MS = 15000

/**
 * Converte o XML de um feed em matérias.
 * @param {string} xml
 * @param {string} feed
 * @returns {import('../domain/materias.js').Materia[]}
 */
export function lerXml(xml, feed) {
  const doc = new DOMParser().parseFromString(xml, 'application/xml')
  const itens = doc.getElementsByTagName('item')
  const materias = []
  for (let i = 0; i < itens.length; i++) {
    const it = itens[i]
    materias.push({
      titulo: limparTitulo(texto(it, 'title')),
      link: texto(it, 'link'),
      imagem: texto(it, 'imagem-destaque'),
      data: Date.parse(texto(it, 'pubDate')),
      editoria: feed,
    })
  }
  return materias
}

/**
 * @param {Element} el
 * @param {string} tag
 */
function texto(el, tag) {
  const filho = el.getElementsByTagName(tag)[0]
  return filho && filho.textContent ? filho.textContent.trim() : ''
}

/**
 * Colchetes viram parênteses: o título em foco usa Rich Text ([u]…[/u]) para o
 * sublinhado, e um colchete no título seria lido como marcação.
 * @param {string} t
 */
const limparTitulo = (t) => t.replace(/\[/g, '(').replace(/\]/g, ')').replace(/\s+/g, ' ')

/**
 * @param {string} feed
 * @returns {Promise<import('../domain/materias.js').Materia[]>}
 */
async function lerFeed(feed) {
  const pedido = fetch(urlDoFeed(feed)).then((r) => {
    if (!r.ok) throw new Error('HTTP ' + r.status)
    return r.text()
  })
  const limite = new Promise((_, rejeitar) =>
    setTimeout(() => rejeitar(new Error('tempo esgotado')), TEMPO_LIMITE_MS)
  )
  return lerXml(await Promise.race([pedido, limite]), feed)
}

/**
 * Pede os 12 feeds em paralelo; um feed que falha é ignorado. Sem Promise.allSettled
 * (Chrome 76+): cada pedido já trata o próprio erro.
 *
 * @returns {Promise<import('../domain/materias.js').Materia[]>}
 */
export async function carregarMaterias() {
  /** @type {string[]} */
  const erros = []
  const feeds = await Promise.all(
    FEEDS.map((f) =>
      lerFeed(f).catch((e) => {
        erros.push(e && e.message ? e.message : String(e))
        return []
      })
    )
  )
  const materias = juntarFeeds(feeds)
  if (materias.length === 0) throw new Error(erros[0] || 'nenhuma matéria')
  return materias
}
