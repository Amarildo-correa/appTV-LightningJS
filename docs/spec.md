# Especificação — Read on TV (Lightning 3 + Blits)

O comportamento é o da maquete: [disposable-base/docs/spec.md](../disposable-base/docs/spec.md). Este arquivo registra o que o app Blits **mantém**, o que **muda** e onde está no código. Em caso de dúvida sobre o comportamento, vale a spec original, exceto nos desvios abaixo.

## Escopo

- Tela inicial: coluna de navegação, abas de editoria e trilhos de matérias (RSS da Agência Brasil).
- Navegação só por direcional, OK e Voltar (mapa de teclas do §3 da spec original, conferido por script).
- Fora do escopo: mouse/toque, tecla S, leitura da matéria e o conteúdo de Busca, Inscrições, Biblioteca, Tempo, Configurações e Conta (mostram o recado).
- Navegador mínimo: Chromium 52 (build legado).

## Onde está cada coisa

| Assunto | Arquivo |
|---|---|
| Foco, teclas, abas, linhas, moldura | `src/pages/Inicio.js` |
| Coluna e destinos | `src/components/` |
| Linha de cartões (virtualizada) | `src/components/conteudo/Linha.js` |
| Regras puras (tempo relativo, texto do cartão) | `src/domain/materias.js` |
| RSS | `src/services/` |
| Tokens visuais | `src/theme/tokens.js` |

## Desvios da spec original

- Fonte Inter (OFL) no lugar da Söhne, pesos 500, 600 e 700. O logo usa 700, não 800.
- Sublinhado do título em foco com 2 px (Rich Text `[u]`), não 3 px.
- Aviso de erro em Medium (500), não Regular (400).
- Moldura de foco única, fixa no palco; no deslize de 180 ms o cartão passa por baixo dela.
- O ícone de "sem imagem" também aparece enquanto a foto carrega.
- Com a tecla segurada, o cartão anterior e o adiantado só são montados quando a tecla é solta.
- O tempo relativo é recalculado a cada troca de aba, não a cada montagem de cartão.
- A piscada usa transição de alpha do Blits (duração 0 e depois 280 ms), não a Web Animations API.
