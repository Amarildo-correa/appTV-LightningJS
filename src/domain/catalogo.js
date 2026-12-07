/**
 * Catálogo fixo do app: feeds, editorias, abas e destinos da coluna de navegação.
 * Regras em docs/spec.md §4 (dados) e §2 (estrutura).
 */

/**
 * Feeds da Agência Brasil em ordem de prioridade. Uma matéria que aparece em vários
 * fica com a editoria do primeiro; as editorias específicas vêm antes de "geral" e
 * "ultimasnoticias".
 */
export const FEEDS = [
  'politica',
  'economia',
  'saude',
  'educacao',
  'justica',
  'direitos-humanos',
  'internacional',
  'esportes',
  'cultura',
  'meio-ambiente',
  'geral',
  'ultimasnoticias',
]

/** @param {string} feed */
export const urlDoFeed = (feed) => `https://agenciabrasil.ebc.com.br/rss/${feed}/feed.xml`

/** Rótulo de cada editoria, na ordem das abas (depois de "Últimas"). */
export const EDITORIAS = {
  politica: 'Política',
  economia: 'Economia',
  saude: 'Saúde',
  geral: 'Geral',
  educacao: 'Educação',
  esportes: 'Esportes',
  cultura: 'Cultura',
  internacional: 'Internacional',
  justica: 'Justiça',
  'direitos-humanos': 'Direitos Humanos',
  'meio-ambiente': 'Meio Ambiente',
}

/** Id da aba que mostra todas as matérias. */
export const ABA_TODAS = 'todas'

/** Política e Economia ficam antes de "Últimas" (aparecem como peek à esquerda). */
const ABAS_ANTES = ['politica', 'economia']

const abasEditoria = Object.keys(EDITORIAS).map((id) => ({ id, rotulo: EDITORIAS[id] }))

/** @type {{id: string, rotulo: string}[]} */
export const ABAS = [
  ...abasEditoria.filter((a) => ABAS_ANTES.indexOf(a.id) !== -1),
  { id: ABA_TODAS, rotulo: 'Últimas' },
  ...abasEditoria.filter((a) => ABAS_ANTES.indexOf(a.id) === -1),
]

/** "Últimas" é a aba inicial (a 3ª), não a 1ª. */
export const ABA_INICIAL = ABAS.findIndex((a) => a.id === ABA_TODAS)

/**
 * Destinos da coluna de navegação. `icone` é o nome do arquivo em public/icons
 * (`<icone>.svg` em contorno e `<icone>-solido.svg` preenchido).
 * @type {{id: string, rotulo: string, grupo: 'meio'|'base', icone: string}[]}
 */
export const NAV = [
  { id: 'busca', rotulo: 'Busca', grupo: 'meio', icone: 'busca' },
  { id: 'inicio', rotulo: 'Início', grupo: 'meio', icone: 'inicio' },
  { id: 'inscricoes', rotulo: 'Inscrições', grupo: 'meio', icone: 'inscricoes' },
  { id: 'salvos', rotulo: 'Biblioteca', grupo: 'meio', icone: 'biblioteca' },
  // No app real, o ícone do Tempo muda conforme a localidade do usuário.
  { id: 'tempo', rotulo: 'Tempo', grupo: 'meio', icone: 'tempo' },
  { id: 'config', rotulo: 'Configurações', grupo: 'base', icone: 'configuracoes' },
  { id: 'conta', rotulo: 'Conta', grupo: 'base', icone: 'conta' },
]

export const NAV_INICIO = NAV.findIndex((n) => n.id === 'inicio')

/** Matérias por linha (trilho). */
export const POR_LINHA = 10
