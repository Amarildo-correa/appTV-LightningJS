/**
 * Ponte com o app Android (android/, WebView). Fora do APK nada disto tem efeito.
 *
 * - Nativo → página: o Android não entrega a tecla Voltar à página (o WebView não a
 *   repassa). A Activity chama `window.readOnTV.voltar()`: true = a página tratou;
 *   false = a Activity fecha o app (TV-DB), como antes na tela inicial.
 * - Página → nativo: `window.ReadOnTVNativo` é injetado pelo WebView
 *   (`addWebMessageListener`) só na origem do app; recebe a matéria aberta, que o
 *   Android grava na fileira Watch Next (Play Next) com o deep link dela.
 */
import type { Materia } from '../domain/tipos.ts'

/** Quem trata o Voltar vindo do Android agora (a página da matéria), ou null. */
let aoVoltar: (() => void) | null = null

export function registrarVoltar(fn: (() => void) | null): void {
  aoVoltar = fn
}

export function instalarPonte(): void {
  window.readOnTV = {
    voltar() {
      if (!aoVoltar) return false
      aoVoltar()
      return true
    },
  }
}

/** Avisa o Android da matéria aberta (só no APK, com o WebView que injeta a ponte). */
export function avisarMateriaAberta(m: Materia): void {
  const nativo = window.ReadOnTVNativo
  if (!nativo || typeof nativo.postMessage !== 'function') return
  nativo.postMessage(JSON.stringify({ id: m.id, titulo: m.titulo, imagem: m.imagem }))
}
