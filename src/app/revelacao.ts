/**
 * Revelação em grupo da moldura do Início (logo, itens da coluna e trilho de abas): as
 * partes trocam o esqueleto pelo conteúdo no mesmo quadro, sem o efeito pipoca de cada uma
 * aparecer quando o próprio recurso (SVG, fonte) chega. A página ainda segura a liberação
 * até os dados dos cartões chegarem (`telaLiberada` em pages/Inicio.ts): a tela inteira sai
 * do esqueleto de uma vez.
 *
 * Cada parte tem um computed `pronta` (o próprio recurso chegou, ou falhou) e espalha
 * `propsRevelacao`, `computedRevelacao` e `watchRevelacao`; no template, mostra o esqueleto
 * com `!$revelada` e o conteúdo com `$revelada`. A página chama `esperarGrupo` com o nome
 * de todas as partes e repassa `liberada` a elas.
 *
 * O grupo se libera quando todas avisam ou no `prazo` (tokens `duracao.prazoMoldura`), o
 * que vier antes: depois do prazo, quem ainda falta aparece sozinho, quando ficar pronto.
 * Um SVG que não carrega não segura a moldura inteira.
 */
type Timer = ReturnType<typeof setTimeout>

/** Nome no grupo de cada item da coluna (ItemNavegacao e a lista de pages/Inicio.ts). */
export const parteNav = (id: string): string => 'nav:' + id

const PARTE_PRONTA = 'revelacao:parte'

export interface PaginaGrupo {
  $listen(evento: string, fn: (dado: unknown) => void): void
  $setTimeout(fn: () => void, ms: number): Timer
}

/** Escuta as `partes` e chama `liberar` uma vez: todas prontas ou `prazo` esgotado. */
export function esperarGrupo(
  pagina: PaginaGrupo,
  partes: readonly string[],
  prazo: number,
  liberar: () => void
): void {
  const faltam: Record<string, boolean> = {}
  let quantas = partes.length
  let liberado = false
  const abrir = () => {
    if (liberado) return
    liberado = true
    liberar()
  }
  for (let i = 0; i < partes.length; i++) faltam[partes[i]] = true
  pagina.$listen(PARTE_PRONTA, (parte) => {
    if (typeof parte !== 'string' || !faltam[parte]) return
    faltam[parte] = false
    if (--quantas === 0) abrir()
  })
  pagina.$setTimeout(abrir, prazo)
}

interface Parte {
  /** nome da parte no grupo (o mesmo que a página passa a `esperarGrupo`) */
  parte: string
  pronta: boolean
  liberada: boolean
  $emit(evento: string, dado?: unknown): void
}

/**
 * `liberada`: o grupo já se liberou. Padrão true: fora de um grupo (sem a página repassar),
 * a parte aparece sozinha assim que fica pronta.
 */
export const propsRevelacao = { liberada: true }

export const computedRevelacao = {
  /** conteúdo à vista (e esqueleto escondido) */
  revelada(this: Parte) {
    return this.pronta && this.liberada
  },
}

export const watchRevelacao = {
  pronta(this: Parte, v: boolean) {
    if (v) this.$emit(PARTE_PRONTA, this.parte)
  },
}
