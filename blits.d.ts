// Plugins do Blits usados pelos componentes (this.$theme). Os templates leem os tokens
// com $$theme.get(...), que o TypeScript não verifica (o template é texto).
import type { ThemePlugin } from '@lightningjs/blits/plugins/theme'

declare global {
  interface Window {
    // Estado da página acessível pelos testes no navegador (?teste=1 ou dev).
    __inicio?: unknown
    __materia?: unknown
    // Ponte com o app Android (src/app/ponte.ts).
    readOnTV?: { voltar(): boolean; menu(): void }
    ReadOnTVNativo?: { postMessage(mensagem: string): void }
  }
}

declare module '@lightningjs/blits' {
  interface CustomComponentProperties {
    $theme?: ThemePlugin
  }
}
