import Blits from '@lightningjs/blits'
import { theme } from '@lightningjs/blits/plugins'

import App from './App.ts'
import { configuracao } from './app/configuracao.ts'
import { instalarPonte } from './app/ponte.ts'
import { abrirEmCanvas, vigiarWebGL } from './app/webgl.ts'
import tokens from './theme/tokens.ts'

// Voltar vindo do app Android (src/app/ponte.ts).
instalarPonte()

// Tema único (escuro). Os templates leem os tokens com $$theme.get('cor.foco').
Blits.Plugin(theme, tokens)

if (configuracao.renderMode === 'webgl') {
  // WebGL passou no teste, mas o renderer não criou o contexto: abre em Canvas.
  try {
    Blits.Launch(App, 'app', configuracao)
  } catch {
    abrirEmCanvas()
  }
  // WebGL que cai depois de aberto e não volta: recarrega em Canvas (src/app/webgl.ts).
  vigiarWebGL(document.getElementById('app'))
} else {
  Blits.Launch(App, 'app', configuracao)
}
