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
  painel: '#1F1F1F', // menu de contexto do cartão; tinta ≈ 13,8:1, repouso ≈ 9,5:1, foco ≈ 10,2:1
  veu: '#000000', // escurece o palco atrás do menu de contexto (com alpha `veuAlpha`)
} as const

/** Opacidade do véu atrás do menu de contexto. */
export const veuAlpha = 0.6

/**
 * Regra única de cor por estado, para texto, ícone e traço (components/comum/Traco.ts):
 * em foco `foco`; ativo ou com a zona em foco `tinta`; em repouso `repouso`.
 */
export const corDoEstado = (focado: boolean, ativo: boolean): string => {
  if (focado) return cor.foco
  return ativo ? cor.tinta : cor.repouso
}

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
  nav: { tamanho: 30, altura: 72 },
  logo: { tamanho: 86, espacamento: -1.72 },
  recado: { tamanho: 28 },
  erro: { tamanho: 36 },
} as const

/** Textos que levam traço de estado (components/comum/Traco.ts). */
export type EstiloTraco = 'titulo' | 'aba' | 'nav'

/** Métricas da Inter, iguais nos três pesos (`lightningMetrics` do MSDF), em unidades de desenho. */
const inter = { ascender: 1984, descender: -494, unidades: 2048 }

/**
 * y da linha de base contado do topo da linha de texto. O renderer centra a caixa
 * ascendente + descendente na altura da linha (TextLayoutEngine.mapTextLayout).
 */
export const linhaDeBase = (tamanho: number, alturaLinha: number): number => {
  const escala = tamanho / inter.unidades
  const caixa = (inter.ascender - inter.descender) * escala
  return (alturaLinha - caixa) / 2 + inter.ascender * escala
}

/**
 * Esqueletos da coluna, das abas e dos cartões: retângulos estáticos em `cor.neutro`.
 * Coluna e abas têm medidas fixas (não seguem a UI real; se a UI mudar, ajustar aqui à
 * parte); os cartões copiam as medidas dos reais. Coluna: um quadrado no lugar do ícone
 * de cada item. Abas: `quantidade` barras iguais, a cada `passo`, a partir de `x`.
 */
export const esqueleto = {
  nav: { x: 17, y: 15, lado: 42 },
  aba: { x: 244, y: 17, w: 160, h: 22, passo: 220, quantidade: 7 },
  /**
   * Cartões do Início (components/conteudo/Esqueleto.ts): `linhas` × `colunas`, a cada
   * `passoX`/`passoY`. A 2ª barra do título usa uma fração de `larguraTexto` por cartão.
   */
  cartao: {
    linhas: 2,
    colunas: 3,
    passoX: 800,
    passoY: 629,
    x: 12,
    titulo: { y: 11.75, w: 699, h: 29 },
    titulo2: { y: 64.25, h: 29 },
    apoio: { y: 119, w: 221, h: 20 },
    foto: { y: 169, w: 736, h: 368 },
    larguraTexto: 736,
    segundaBarra: [0.62, 0.55, 0.7, 0.68, 0.58, 0.64],
  },
} as const

/**
 * Esqueleto da matéria (components/conteudo/EsqueletoMateria.ts e `#esqueleto-materia` do
 * index.html, nas mesmas posições): desenho próprio, estático, que não segue a tela real.
 * Duas barras de título, uma linha de apoio, a foto à esquerda e linhas de texto à direita
 * (a última mais curta).
 */
export const esqueletoMateria = {
  titulo: { x: 216, y: 150, h: 48, larguras: [1260, 840], passo: 70 },
  apoio: { x: 216, y: 310, w: 320, h: 26 },
  foto: { x: 216, y: 384, w: 736, h: 414 },
  texto: { x: 1016, y: 384, w: 688, h: 24, passo: 52, linhas: 8, ultima: 420 },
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
  /**
   * Distância da linha de base do texto ao topo do traço, por estilo. Botões (coluna e
   * abas) mais afastados. Aba: 9, para o traço terminar em cima da régua (38,9 + 9 + 6 ≈ 54,
   * régua em 54–56 do cabeçalho); com mais, a régua, desenhada depois, cobre a base do traço.
   */
  tracoVao: { titulo: 6, aba: 9, nav: 11 },
  aba: { altura: 56, padding: 28, vao: 12 },
  regua: 2,
  navItem: { w: 320, h: 72, padding: 20, icone: 36, vaoIcone: 24, vao: 12 },
  /** Deslocamento do palco com a coluna aberta: 480 − 208 = 272 px. */
  empurraPalco: RAIL_ABERTA - RAIL,
} as const

/**
 * Moldura de foco e anel do cartão, derivados de `geo` (nada de número solto nos templates):
 * `w`×`h` é a caixa do cartão (o grupo que escala no press); `y` o topo do quadro dentro dela.
 */
export const moldura = {
  w: geo.cartao,
  h: geo.alturaCartao,
  y: geo.faixaTexto,
  alturaQuadro: geo.moldura,
  borda: geo.bordaFoco,
  miolo: { w: geo.cartao - 2 * geo.bordaFoco, h: geo.moldura - 2 * geo.bordaFoco },
  baseY: geo.faixaTexto + geo.moldura - geo.bordaFoco,
  lateralY: geo.faixaTexto + geo.bordaFoco,
  lateralH: geo.moldura - 2 * geo.bordaFoco,
  direitaX: geo.cartao - geo.bordaFoco,
} as const

/**
 * Tela de destino da coluna (components/conteudo/TelaDestino.ts), no palco: o título na
 * posição das abas (o texto alinha com o da 1ª aba) e os botões a partir da linha dos
 * cartões, em coluna, com o passo da coluna de navegação. O ícone do botão fica em x = 17
 * dentro do item: `botaoX` alinha o ícone com o título.
 */
export const tela = {
  tituloX: 28,
  tituloY: geo.margemY,
  /** Título da tela, maior que as abas (30): termina antes da linha dos botões (150). */
  titulo: { tamanho: 56, altura: 68 },
  botaoX: 11,
  botaoY: geo.focoY,
  passo: 84,
} as const

export const duracao = {
  coluna: 280, // abrir/fechar a coluna e a piscada de troca de conteúdo (--duracao)
  pisca: 150, // sublinhado do título apagado ao trocar de cartão
  nav: 180, // deslize leve dos trilhos (--duracao-nav), só com a tecla não segurada
  recado: 200,
  recadoVisivel: 4500, // tempo para ler a 3 m
  atrasoEsqueleto: 300,
  /** espera máxima pela moldura (fonte, ícones) depois que os dados chegam: app/revelacao.ts */
  prazoMoldura: 800,
  // Teclas, no padrão do YouTube na TV (docs/teclas-youtube-tv.md):
  segurarOk: 400, // OK segurado por este tempo (long_press_timeout do Android) num cartão abre o menu de contexto
  /**
   * Tecla segurada: um passo por animação, e a animação dura o passo (movimento contínuo).
   * Horizontal (cartões, abas) e vertical (linhas).
   */
  passoSegurado: { h: 200, v: 300 },
  /**
   * Tecla segurada: a 1ª repetição só vale depois deste tempo, como no Android (emulador e TV:
   * key repeat timeout de 400 ms). No teclado do PC a repetição vem do Windows, com atraso próprio.
   */
  atrasoRepeticao: 400,
  pressAperta: 90, // OK apertado: o item em foco encolhe (ease-out)
  pressSolta: 120, // OK solto: volta a 1,0 (ease-out)
  continuo: 2000, // segurando há mais que isto: deslize em velocidade constante (linear)
} as const

/**
 * Escala com o OK apertado (só `scale`, a partir do centro). Foco, repouso e ativo têm o mesmo
 * tamanho (1,0): só o aperto muda. Cartão: `press`. Botões (item da coluna, aba, ação do menu,
 * Voltar): `pressBotao`, 6% menor.
 */
export const escala = { press: 0.96, pressBotao: 0.94 } as const

export default { cor, fonte, tipo, geo, moldura, tela, duracao, escala, esqueleto }
