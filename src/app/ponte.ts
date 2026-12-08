/**
 * Ponte com o app Android (android/, WebView). Fora do APK nada disto tem efeito.
 *
 * - Nativo → página: o Android não entrega a tecla Voltar à página (o WebView não a
 *   repassa). A Activity chama `window.readOnTV.voltar()`: true = a página tratou;
 *   false = a Activity fecha o app (TV-DB), como antes na tela inicial. Quem trata: a
 *   matéria, ou o Início com o menu de contexto do cartão aberto (fecha o menu).
 * - Nativo → página: o botão ☰ (`KEYCODE_MENU`) chega por `window.readOnTV.menu()`.
 * - Página → nativo: `window.ReadOnTVNativo` é injetado pelo WebView
 *   (`addWebMessageListener`) só na origem do app; recebe a matéria aberta, que o
 *   Android grava na fileira Watch Next (Play Next) com o deep link dela.
 */
import type { Materia } from '../domain/tipos.ts'
import { TECLA_MENU } from './teclas.ts'

/** Quem trata o Voltar vindo do Android agora (a página da matéria), ou null. */
let aoVoltar: (() => void) | null = null

export function registrarVoltar(fn: (() => void) | null): void {
  aoVoltar = fn
}

/**
 * Simula a tecla no documento (keydown e keyup), como se viesse do controle: passa pelo
 * keymap e pelo foco do Blits, que lê só o `keyCode`. O Chrome 52 não aceita `keyCode`
 * no construtor do KeyboardEvent; por isso a propriedade é definida no objeto.
 */
function simularTecla(keyCode: number): void {
  for (const tipo of ['keydown', 'keyup']) {
    const e = new KeyboardEvent(tipo, { bubbles: true, cancelable: true })
    Object.defineProperty(e, 'keyCode', { get: () => keyCode })
    Object.defineProperty(e, 'which', { get: () => keyCode })
    document.dispatchEvent(e)
  }
}

export function instalarPonte(): void {
  // Atalho de teclado de PC para o ☰: só Ctrl+B (o B sozinho fica livre para o teclado de
  // texto da UI). O keymap do Blits lê só o keyCode, então o Ctrl é checado aqui.
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.keyCode !== 66 || !e.ctrlKey || e.altKey || e.metaKey) return
      e.preventDefault()
      if (!e.repeat) simularTecla(TECLA_MENU)
    },
    true
  )
  window.readOnTV = {
    voltar() {
      if (!aoVoltar) return false
      aoVoltar()
      return true
    },
    /** Botão ☰ do controle (a Activity o intercepta; o WebView não garante repassá-lo). */
    menu() {
      simularTecla(TECLA_MENU)
    },
  }
}

/** Avisa o Android da matéria aberta (só no APK, com o WebView que injeta a ponte). */
export function avisarMateriaAberta(m: Materia): void {
  const nativo = window.ReadOnTVNativo
  if (!nativo || typeof nativo.postMessage !== 'function') return
  nativo.postMessage(JSON.stringify({ id: m.id, titulo: m.titulo, imagem: m.imagem }))
}
