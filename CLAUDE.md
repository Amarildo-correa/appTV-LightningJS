# appTV-LightningJS

App de notícias para TV (Read on TV, RSS da Agência Brasil) em **Lightning 3 + Blits**, reescrito a partir da maquete em `disposable-base/`.
Prioridade: desempenho em TV fraca. Navegador mínimo: **Chromium 52** (build legado via `@vitejs/plugin-legacy`).

- TypeScript (6.0, `strict`): tudo em `.ts`; imports entre arquivos levam a extensão `.ts`; sem `enum`/`namespace` (`erasableSyntaxOnly`). Tipos de dados em `src/domain/tipos.ts`; plugins do Blits em `blits.d.ts`. Os templates (texto) não são checados pelo TS. Sem `any`: use `unknown` com validação.
- Estrutura: `src/domain` (funções puras, testadas), `src/services` (RSS), `src/components` (apresentação, por props), `src/pages` (`Inicio.ts` e `Materia.ts`: foco e teclas; rotas `#/` e `#/materia/:id` no router do Blits, em `src/App.ts`), `src/app/ponte.ts` (Voltar e Watch Next com o app Android), `src/theme/tokens.ts`.
- Comandos: `npm run dev | build | preview | typecheck | lint`, `npm test` (`node --test "test/**/*.test.ts"`, roda `.ts` direto: exige Node ≥ 24.12, ver `engines`).
- App Android TV em `android/` (Kotlin, uma Activity com WebView): carrega o app do GitHub Pages (workflow `.github/workflows/pages.yml`, a cada push na `main`); no APK só a abertura (splash do sistema) e a tela de carregamento nativas (logo + três pontos em `AnimatedVectorDrawable`), o deep link `readontv://materia/<id>` e o Watch Next. `npm run android:build | android:abrir | android:medir`; detalhes em `android/tools/README.md`.
- Parâmetros de URL: `?fps=1`, `?narrador=1`, `?teste=1` (expõe `window.__inicio`, o estado da página, para testes no navegador), `?inspetor=1` (dev), `?canvas=1` (força o renderer Canvas, o fallback sem WebGL de `src/app/webgl.ts`), `?qualidade=<n>` (força o `renderQuality`; regra em `src/domain/escala.ts`).
- Antes de usar API do Blits/Lightning, leia `docs/README.md` (Context7 `/lightning-js/blits`); nunca exemplos de Lightning 2.
- Toda tela focável tem estado e retorno visual: foco por prop, e o OK com press (`okApertado` no estado da tela → prop `pressionado` no item em foco; escala em `components/comum/press.ts`; ação no keyup). O OK de toda tela passa pelo núcleo `src/app/okPress.ts` (`apertarOk(this, {agir, pronto?, longo?}, e)`; long press opcional, o Inicio usa); botão novo espalha `propsPress` e `computedPress` de `components/comum/press.ts`. Medidas de template vêm de `$$theme.get(...)` (tokens), não de número solto.
- Componentes: adapte de `lightning-js/blits-components` e `blits-example-app` (origem + Apache-2.0 no topo); nada de `@lightningjs/ui-components`.
- Templates: sem `${...}` nem comentários HTML; tokens por `$$theme.get(...)`.
- Sem APIs fora do Chrome 52 (`AbortController`, `Promise.allSettled`, `structuredClone`, `ResizeObserver`).
- Pegadinhas do Blits: texto só faz layout com o pai em alpha > 0; o for-loop não reage a mutações dentro dos itens; cor/alpha não valem na raiz do template; `:show` e `:alpha.transition` no mesmo elemento quebram (ao voltar a true, o show copia o objeto da transição).
- Testes e medições: só quando a lógica não basta para saber se funciona (comportamento que o código não garante, regra com borda numérica). Não meça FPS por ruído, não repita teste igual em outro emulador ou densidade, não invente verificação que o pedido não fez. Ajuste visual pequeno e claro: edite, faça o build e deixe o usuário conferir.
- Comportamento e visual de referência: `disposable-base/docs/`; decisões e números em `docs/desempenho.md`.
