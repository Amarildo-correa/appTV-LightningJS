/**
 * Catálogo fixo do app: feeds, editorias, abas e destinos da coluna de navegação.
 * Regras em docs/spec.md §4 (dados) e §2 (estrutura).
 */

import type { Aba, AcaoCartao, Destino } from './tipos.ts'

/**
 * Feeds da Agência Brasil em ordem de prioridade. Uma matéria que aparece em vários
 * fica com a editoria do primeiro; as editorias específicas vêm antes de "geral" e
 * "ultimasnoticias".
 */
export const FEEDS: string[] = [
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

export const urlDoFeed = (feed: string): string =>
  `https://agenciabrasil.ebc.com.br/rss/${feed}/feed.xml`

/** Rótulo de cada editoria, na ordem das abas (depois de "Últimas"). */
export const EDITORIAS: Record<string, string> = {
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
const ABAS_ANTES: string[] = ['politica', 'economia']

const abasEditoria: Aba[] = Object.keys(EDITORIAS).map((id) => ({ id, rotulo: EDITORIAS[id] }))

export const ABAS: Aba[] = [
  ...abasEditoria.filter((a) => ABAS_ANTES.indexOf(a.id) !== -1),
  { id: ABA_TODAS, rotulo: 'Últimas' },
  ...abasEditoria.filter((a) => ABAS_ANTES.indexOf(a.id) === -1),
]

/** "Últimas" é a aba inicial (a 3ª), não a 1ª. */
export const ABA_INICIAL = ABAS.findIndex((a) => a.id === ABA_TODAS)

/**
 * Destinos da coluna de navegação. `icone` é o nome do arquivo em public/icons
 * (`<icone>.svg` em contorno e `<icone>-solido.svg` preenchido).
 */
export const NAV: Destino[] = [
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

/**
 * Menu de contexto do cartão (OK segurado). Ler abre a matéria; Salvar e Ocultar ainda não
 * têm ação nesta prévia (mostram o recado).
 */
export const ACOES_CARTAO: AcaoCartao[] = [
  { id: 'ler', rotulo: 'Ler', icone: 'ler', solido: false },
  { id: 'salvar', rotulo: 'Salvar', icone: 'salvar', solido: false },
  { id: 'ocultar', rotulo: 'Ocultar', icone: 'ocultar', solido: false },
]

/** Matérias por linha (trilho). */
export const POR_LINHA = 10
