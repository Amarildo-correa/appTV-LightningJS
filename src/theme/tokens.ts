/**
 * Tokens do design system (docs/design-system.md). Fonte única: os templates leem pelo
 * plugin de tema (`$$theme.get('cor.foco')`) e o código JS importa daqui.
 * Medidas em px da tela de 1920×1080 (dp × 2).
 */

export const cor = {
  fundo: '#121212',
  neutro: '#303030', // quadro da foto antes de carregar; esqueleto
  tinta: '#EBEBEB', // estado ativado; sobre o fundo ≈ 15,7:1
  repouso: '#C4C4C4', // botões em repouso, apoio e título; ≈ 10,8:1
  suave: '#B3B3B3', // só o aviso de erro
  roxo: '#9B87FF', // marca; 6,52:1
  foco: '#F5C542', // EXCLUSIVO do foco do controle
  iconeFallback: '#7A7A7A', // ícone do quadro sem imagem; decorativo, 3,07:1 sobre neutro
  regua: '#525252', // régua sob as abas; decorativa, 2,40:1
} as const

/** Famílias MSDF registradas em app/configuracao.js (Inter: substituta livre da Söhne). */
export const fonte = {
  media: 'inter-500',
  semi: 'inter-600',
  negrito: 'inter-700',
} as const

export const tipo = {
  titulo: { tamanho: 42, altura: 52.5, espacamento: -0.42 },
  apoio: { tamanho: 26, altura: 32, espacamentoEditoria: 1.56 },
  aba: { tamanho: 30, altura: 56 },
  nav: { tamanho: 30 },
  logo: { tamanho: 86, espacamento: -1.72 },
  recado: { tamanho: 28 },
  erro: { tamanho: 36 },
} as const

const RAIL = 208
const RAIL_ABERTA = 480

export const geo = {
  tela: { w: 1920, h: 1080 },
  margemX: 96,
  margemY: 54,
  rail: RAIL,
  railAberta: RAIL_ABERTA,
  focoX: 216,
  focoY: 150,
  cartao: 760,
  vao: 40,
  entreLinhas: 80,
  faixaApoio: 32,
  faixaTitulo: 105,
  bordaFoco: 6,
  respiro: 6,
  conteudo: 12, // borda + respiro
  faixaTexto: 157, // 105 + 8 + 32 + 12
  moldura: 392, // 368 + 2 × 12
  foto: { w: 736, h: 368 },
  alturaCartao: 549,
  passoX: 800, // cartão + vão
  passoY: 629, // cartão + entre linhas
  janela: 1704, // 1920 − focoX
  /** Espessura do traço de foco: item da coluna, aba e sublinhado do título do cartão. */
  traco: 6,
  tracoRecuo: 2, // sublinhado do título: sobe da base da caixa do texto
  aba: { altura: 56, padding: 28, vao: 12 },
  regua: 2,
  navItem: { w: 320, h: 72, padding: 20, icone: 36, vaoIcone: 24, vao: 12 },
  /** Deslocamento do palco com a coluna aberta: 480 − 208 = 272 px. */
  empurraPalco: RAIL_ABERTA - RAIL,
} as const

export const duracao = {
  coluna: 280, // abrir/fechar a coluna e a piscada de troca de conteúdo (--duracao)
  nav: 180, // deslize leve dos trilhos (--duracao-nav), só com a tecla não segurada
  recado: 200,
  recadoVisivel: 4500, // tempo para ler a 3 m
  atrasoEsqueleto: 300,
} as const

export default { cor, fonte, tipo, geo, duracao }
