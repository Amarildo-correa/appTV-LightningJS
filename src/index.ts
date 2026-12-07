import Blits from '@lightningjs/blits'
import { theme } from '@lightningjs/blits/plugins'

import App from './App.ts'
import { configuracao } from './app/configuracao.ts'
import tokens from './theme/tokens.ts'

// Tema único (escuro). Os templates leem os tokens com $$theme.get('cor.foco').
Blits.Plugin(theme, tokens)

Blits.Launch(App, 'app', configuracao)
