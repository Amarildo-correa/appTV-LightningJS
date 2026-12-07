# Design system — Read on TV (Lightning 3 + Blits)

Medidas, cores e tipografia são os de [disposable-base/docs/design-system.md](../disposable-base/docs/design-system.md). No app, os valores vivem em `src/theme/tokens.ts` e são lidos por `$$theme.get(...)` nos templates (`this.$theme` no JS). O visual já foi aprovado.

## Diferenças em relação à maquete

- **Fonte:** Inter em MSDF (pesos 500, 600, 700), gerada em `public/fonts`. O build não copia `.ttf` nem `.config.json` (plugin `semFontesFonte` em `vite.config.js`).
- **Sublinhado do título em foco:** 2 px, por Rich Text (`[u]…[/u]`).
- **Moldura de foco:** um único retângulo fixo em y=307 do palco, atrás das linhas.
- **Cartão:** elementos simples dentro do for-loop de `Linha`, sem componente por cartão.
- **Sem imagem:** o ícone fica sempre por baixo da foto, que o cobre quando carrega.
- **Escala:** o Blits ajusta pela altura real da tela; numa TV 720p o canvas tem 1280×720.
