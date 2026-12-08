/**
 * Mapa de teclas (keyCode → nome do evento de input do Blits). É mesclado ao mapa
 * padrão do Blits (setas, Enter = 13, Backspace = 8 → `back`).
 *
 * Voltar (docs/spec.md §3): Escape, Backspace, GoBack e BrowserBack viram `back`,
 * e também as teclas Voltar dos controles de webOS (461) e Tizen (10009).
 *
 * Menu ☰ (docs/teclas-youtube-tv.md §5): abre ou fecha a coluna de navegação. No teclado
 * é a tecla ContextMenu (93), o mesmo código que o Chromium dá ao `KEYCODE_MENU` do
 * Android. No app Android a Activity intercepta o botão e o repassa pela ponte
 * (`window.readOnTV.menu()`, src/app/ponte.ts), que dispara este mesmo keyCode.
 */
export const TECLA_MENU = 93

export const TECLAS: Record<number, string> = {
  27: 'back', // Escape (no padrão do Blits seria `escape`)
  166: 'back', // BrowserBack
  461: 'back', // LG webOS
  10009: 'back', // Samsung Tizen
  [TECLA_MENU]: 'menu', // ContextMenu / botão ☰
}
