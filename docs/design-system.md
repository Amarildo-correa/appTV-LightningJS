# Design system — Read on TV (Lightning 3 + Blits)

Medidas, cores e tipografia são os de [disposable-base/docs/design-system.md](../disposable-base/docs/design-system.md). No app, os valores vivem em `src/theme/tokens.ts` e são lidos por `$$theme.get(...)` nos templates (`this.$theme` no JS). O visual já foi aprovado.

## Diferenças em relação à maquete

- **Fonte:** Inter em MSDF (pesos 500, 600, 700), gerada em `public/fonts`. O build não copia `.ttf` nem `.config.json` (plugin `semFontesFonte` em `vite.config.js`).
- **Traços de estado:** um só componente, `components/comum/Traco.ts`, para o item da coluna, a aba e o sublinhado do título (até 2 linhas): espessura `geo.traco` (6 px), distância da linha de base ao traço `geo.tracoVao` (título 6 px, abas 9 px, coluna 11 px), cor pela regra `corDoEstado` de `theme/tokens.ts` (foco `cor.foco`, ativo `cor.tinta`, repouso oculto). A moldura da foto fica de fora.
- **Moldura de foco:** um único retângulo fixo em y=307 do palco, atrás das linhas.
- **Cartão:** elementos simples dentro do for-loop de `Linha`, sem componente por cartão.
- **Sem imagem:** o ícone fica sempre por baixo da foto, que o cobre quando carrega.
- **Escala:** o Blits ajusta pela altura real da tela; numa TV 720p o canvas tem 1280×720.
