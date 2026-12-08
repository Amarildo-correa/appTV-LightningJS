/**
 * Núcleo do OK de toda tela (docs/design-system.md "Press do OK"): o keydown liga
 * `okApertado` (a tela repassa como `pressionado` ao item em foco) e a ação roda no keyup.
 * Repetições do OK são ignoradas, inclusive keydown sem `repeat` antes do keyup. Opcional: long press (`longo`), que age sozinho depois de
 * `ms` e consome o keyup.
 *
 * Uso, no `input` da tela (a tela precisa ter `okApertado: false` no estado):
 *   enter(e) { return apertarOk(this, { agir: () => this.confirmar() }, e) }
 * Com long press e condição de pronto, ver `opcoesOk` em pages/Inicio.ts. Para descartar o
 * aperto quando o foco muda (outra tecla com o OK segurado), chame `cancelarOk(this)`.
 *
 * O estado interno (aguardando o keyup, long press já disparou, timer) fica por tela, num
 * WeakMap: duas telas vivas ao mesmo tempo (Inicio por baixo da Matéria) não se misturam.
 */
type Timer = ReturnType<typeof setTimeout>

export interface PaginaOk {
  okApertado: boolean
  $setTimeout(fn: () => void, ms: number): Timer
  $clearTimeout(timer: Timer): void
}

export interface OpcoesOk {
  /** Ação do clique curto, no keyup. */
  agir(): void
  /** Falso: o OK é ignorado (ex.: matérias ainda carregando). Padrão: sempre pronto. */
  pronto?(): boolean
  /** Long press: depois de `ms`, se `quando()` valer no keydown, roda `agir` e o keyup não faz nada. */
  longo?: { ms: number; quando(): boolean; agir(): void }
}

interface EstadoOk {
  armado: boolean
  consumido: boolean
  timer: Timer | 0
}

const estados = new WeakMap<object, EstadoOk>()

/** keyCode do OK (Enter; o DPAD_CENTER do Android chega como 13 na WebView). */
const TECLA_OK = 13

/**
 * OK fisicamente apertado (entre o keydown e o keyup), em qualquer tela. Algumas WebViews
 * (emulador GoogleTV_Limited_Hardware) mandam, com o OK segurado, um 2º keydown sem
 * `repeat`; sem esta trava ele valia como aperto novo e, depois do long press, o keyup
 * acionava o "Ler" do menu de contexto. Solto pelo keyup real (ouvido aqui, não pelo
 * tratador da tela, que some se a tela for destruída) ou quando a janela perde o foco.
 */
let okPreso = false
if (typeof window !== 'undefined') {
  window.addEventListener(
    'keyup',
    (e) => {
      if (e.keyCode === TECLA_OK) okPreso = false
    },
    true
  )
  window.addEventListener('blur', () => {
    okPreso = false
  })
}

const estadoDe = (pagina: object): EstadoOk => {
  let s = estados.get(pagina)
  if (!s) {
    s = { armado: false, consumido: false, timer: 0 }
    estados.set(pagina, s)
  }
  return s
}

const pararTimer = (pagina: PaginaOk, s: EstadoOk): void => {
  if (!s.timer) return
  pagina.$clearTimeout(s.timer)
  s.timer = 0
}

/** Descarta o OK apertado, sem ação (o foco mudou com a tecla segurada). */
export const cancelarOk = (pagina: PaginaOk): void => {
  const s = estadoDe(pagina)
  s.armado = false
  pararTimer(pagina, s)
  if (pagina.okApertado) pagina.okApertado = false
}

/** keyup do OK: clique curto, a menos que o long press já tenha agido. */
export const soltarOk = (pagina: PaginaOk, opcoes: OpcoesOk): void => {
  const s = estadoDe(pagina)
  const age = s.armado && !s.consumido
  s.consumido = false
  cancelarOk(pagina)
  if (age) opcoes.agir()
}

/** keydown do OK. Devolve o tratador do keyup (o Blits o chama quando a tecla é solta). */
export const apertarOk = (pagina: PaginaOk, opcoes: OpcoesOk, e?: KeyboardEvent): (() => void) => {
  const soltar = () => soltarOk(pagina, opcoes)
  if (e && (e.repeat === true || okPreso)) return soltar
  if (e) okPreso = true
  const s = estadoDe(pagina)
  s.consumido = false
  if (opcoes.pronto && !opcoes.pronto()) return soltar
  s.armado = true
  pagina.okApertado = true
  const longo = opcoes.longo
  if (longo && longo.quando()) {
    pararTimer(pagina, s)
    s.timer = pagina.$setTimeout(() => {
      s.timer = 0
      s.consumido = true
      // A ação longa abre outra coisa: o item volta ao tamanho normal.
      pagina.okApertado = false
      longo.agir()
    }, longo.ms)
  }
  return soltar
}
