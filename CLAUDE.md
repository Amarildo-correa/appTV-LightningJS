# appTV-LightningJS

App de notícias para TV (Read on TV, RSS da Agência Brasil) em **Lightning 3 + Blits**. Prioridade: desempenho em TV fraca; navegador mínimo **Chromium 52** (build legado via `@vitejs/plugin-legacy`).
Antes de usar API do Blits/Lightning, leia [docs/README.md](docs/README.md) (Context7 `/lightning-js/blits`, código em `node_modules/@lightningjs/blits/src`); nunca exemplos de Lightning 2.
Componentes: copie de `lightning-js/blits-components` e `blits-example-app` e adapte (origem + Apache-2.0 no topo); nada de `@lightningjs/ui-components` ou `@lightningtv/solid-ui`.
Estrutura: `src/domain` (funções puras, testadas), `src/services` (RSS), `src/components` (só apresentação, por props), `src/pages/Inicio.js` (dono do foco e das teclas), `src/theme/tokens.js`.
Comandos: `npm run dev | build | preview`, `node --test test/`, `./node_modules/.bin/eslint src test`. Parâmetros: `?fps=1`, `?narrador=1`, `?teste=1`, `?inspetor=1`.
Templates: sem `${...}` nem comentários HTML; tokens por `$$theme.get(...)`. Sem APIs fora do Chrome 52 (`AbortController`, `Promise.allSettled`, `structuredClone`, `ResizeObserver`).
Pegadinhas do Blits: texto só faz layout com o pai em alpha > 0; o for-loop não reage a mutações dentro dos itens; cor/alpha não valem na raiz do template.
Comportamento e visual de referência em `disposable-base/docs/` (spec e design system); o visual já foi aprovado, o foco agora é desempenho.
