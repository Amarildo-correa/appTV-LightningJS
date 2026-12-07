// Plugins do Blits usados pelos componentes (this.$theme). Os templates leem os tokens
// com $$theme.get(...), que o TypeScript não verifica (o template é texto).
import type { ThemePlugin } from '@lightningjs/blits/plugins/theme'

declare module '@lightningjs/blits' {
  interface CustomComponentProperties {
    $theme?: ThemePlugin
  }
}
