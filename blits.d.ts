// Plugins do Blits usados pelos componentes (this.$theme). Os templates leem os tokens
// com $$theme.get(...), que o TypeScript não verifica (o template é texto).
import type { ThemePlugin } from '@lightningjs/blits/plugins/theme'

// Estado da página acessível pelos testes no navegador (?teste=1 ou dev).
declare global {
  interface Window {
    __inicio?: unknown
  }
}

declare module '@lightningjs/blits' {
  interface CustomComponentProperties {
    $theme?: ThemePlugin
  }
}
