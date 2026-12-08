/**
 * Tipos de dados do app, num só lugar: quem lê o código entende o formato de uma
 * matéria, de uma linha ou do estado do foco sem abrir as funções que os usam.
 */

/** Matéria já lida do RSS (docs/spec.md §4). */
export interface Materia {
  titulo: string
  /** Número do `guid` (id da matéria no site; abre em /node/{id}): identidade e chave dos for-loops. */
  id: string
  /** URL da foto, ou '' se não houver. */
  imagem: string
  /** Publicação em ms (epoch); NaN se inválida. */
  data: number
  /** Id do feed de origem. */
  editoria: string
}

/** Texto pronto para desenhar um cartão, calculado uma vez por aba. */
export interface CartaoVisao {
  /** Chave do for-loop. */
  id: string
  titulo: string
  /** Rótulo em maiúsculas, ou '' (dentro de uma editoria). */
  editoria: string
  /** Tempo relativo, com " | " antes quando há editoria. */
  apoio: string
  imagem: string
}

/** Linha de cartões (trilho). */
export interface Linha<T = CartaoVisao> {
  /** Único por aba (chave do for-loop de linhas). */
  id: string
  itens: T[]
  /** Cartão em foco, lembrado ao sair e voltar. */
  indice: number
}

export interface Aba {
  id: string
  rotulo: string
}

/** Destino da coluna de navegação. */
export interface Destino {
  id: string
  rotulo: string
  grupo: 'meio' | 'base'
  /** Nome do arquivo em public/icons (`<icone>.svg` e `<icone>-solido.svg`). */
  icone: string
  /** false: o ícone não tem versão sólida (ex.: a seta do Voltar); usa o contorno. */
  solido?: boolean
  /**
   * Conteúdo do destino no palco. Sem `tela`, o conteúdo é próprio da página (o Início, com
   * abas e trilhos). Destino novo: só declarar a tela aqui, sem código de foco novo.
   */
  tela?: Tela
}

/** Botão de uma tela de destino (ícone + rótulo, o mesmo botão da coluna). */
export interface BotaoTela {
  id: string
  rotulo: string
  /** Nome do arquivo em public/icons. */
  icone: string
  solido?: boolean
  /** Recado mostrado pelo OK no botão. */
  aviso: string
}

/** Tela de um destino da coluna: título e botões em coluna (↑/↓ escolhem, OK aciona). */
export interface Tela {
  titulo: string
  botoes: BotaoTela[]
}

/** Ação do menu de contexto do cartão (Ler, Salvar, Ocultar). */
export interface AcaoCartao {
  id: string
  rotulo: string
  /** Nome do arquivo em public/icons (só contorno: `solido: false`). */
  icone: string
  solido: false
}

/**
 * Zonas de foco (docs/spec.md §3). `contexto`: menu de contexto do cartão, aberto pelo OK
 * segurado (docs/teclas-youtube-tv.md).
 */
export type Zona = 'nav' | 'abas' | 'cartoes' | 'contexto' | 'destino'

/** Zonas do conteúdo do Início (para onde a coluna devolve o foco no Início). */
export type ZonaInicio = 'abas' | 'cartoes'

/**
 * Teclas da máquina de foco. `segurar`: OK segurado por 400 ms num cartão (long press; a
 * página mede o tempo). `menu`: botão ☰ do controle, abre ou fecha a coluna de navegação.
 */
export type Tecla = 'left' | 'right' | 'up' | 'down' | 'enter' | 'back' | 'segurar' | 'menu'

export interface EstadoFoco {
  zona: Zona
  /**
   * Última zona do Início (abas ou cartões): → ou ☰ na coluna, no Início, volta a ela. Só muda
   * ao sair do Início; as telas de destino guardam o foco em `focoTela`.
   */
  zonaAnterior: ZonaInicio
  /** Item da coluna em foco = destino atual (focar um item já troca o conteúdo). */
  navIndice: number
  /** Botão em foco na tela de cada destino (índice em NAV): a memória de foco do destino. */
  focoTela: number[]
  /** Aba em foco. */
  abaIndice: number
  /** Aba selecionada (conteúdo na tela). */
  abaSel: number
  linhaAtiva: number
  /** Cartão em foco de cada linha. */
  indices: number[]
  /** Ação em foco no menu de contexto do cartão. */
  acaoIndice: number
}

export interface ContextoFoco {
  /** Quantos cartões tem cada linha da aba atual. */
  tamanhos: number[]
  numAbas: number
  nav: unknown[]
  navInicio: number
  /**
   * Tela de cada destino (índice em NAV), ou null (Início: conteúdo próprio da página). Do
   * botão, a máquina de foco só lê o recado.
   */
  telas: ({ botoes: Pick<BotaoTela, 'aviso'>[] } | null)[]
  /** Ações do menu de contexto do cartão (a 1ª, Ler, abre a matéria). */
  acoes: { rotulo: string }[]
}

/** `abrir`: OK num cartão abre a matéria em foco (a página resolve qual). */
export type Efeito =
  { tipo: 'avisar'; texto: string } | { tipo: 'aba'; indice: number } | { tipo: 'abrir' } | null
