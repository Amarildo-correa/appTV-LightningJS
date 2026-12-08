# Especificação — Read on TV (Lightning 3 + Blits)

O comportamento é o da maquete: [disposable-base/docs/spec.md](../disposable-base/docs/spec.md). Este arquivo registra o que o app Blits **mantém**, o que **muda** e onde está no código. Em caso de dúvida sobre o comportamento, vale a spec original, exceto nos desvios abaixo.

## Escopo

- Tela inicial: coluna de navegação, abas de editoria e trilhos de matérias (RSS da Agência Brasil).
- Navegação por direcional, OK e Voltar (mapa de teclas do §3 da spec original, conferido por script), mais o botão ☰ e o OK segurado (abaixo).
- Teclas no padrão do YouTube na TV ([teclas-youtube-tv.md](teclas-youtube-tv.md)):
  - **OK:** em qualquer zona a ação vale ao soltar a tecla; ao apertar, o item em foco encolhe um pouco (escala 0,96, ver design-system). No cartão, segurado por 400 ms, abre o menu de contexto (Ler, Salvar, Ocultar), e soltar depois não abre a matéria. Outra tecla com o OK apertado descarta o aperto.
  - **OK nas abas e na coluna:** OK numa aba leva ao 1º cartão da aba (a seleção não muda; sem linhas, nada acontece). OK no Início da coluna fecha a coluna e devolve o foco ao último cartão em foco (mesma linha e mesmo cartão, sem mover os rails, como no YouTube TV).
  - **Destinos da coluna (modelo do YouTube TV):** a coluna é fixa e focar um item já troca o conteúdo do palco. OK, → e ☰ fecham a coluna e entram no conteúdo do destino com o foco que ele lembra (no Início: zona, linha e cartão; nas outras telas: o botão em foco). Busca, Inscrições, Biblioteca, Tempo, Configurações e Conta têm tela própria: título e botões em coluna (↑/↓ escolhem; OK mostra o recado "Área em desenvolvimento"; ← e Voltar devolvem à coluna). As telas são declaradas em `NAV[].tela` (`src/domain/catalogo.ts`): destino novo é uma entrada no catálogo, sem código de foco novo. Cada tela é montada uma vez e só troca de visibilidade.
  - **Menu de contexto:** ↑/↓ escolhem, OK executa e fecha (Ler abre a matéria; Salvar e Ocultar mostram o recado "ação fora desta prévia"), Voltar e ← fecham. O foco volta ao mesmo cartão.
  - **Tecla segurada:** um passo a cada 200 ms (cartões e abas) ou 300 ms (linhas), com deslize contínuo; depois de 2 s, velocidade constante (curva linear). Soltar não anda um passo a mais.
  - **☰ (ContextMenu, keyCode 93; no Android, `KEYCODE_MENU` pela ponte):** abre a coluna de navegação de qualquer zona; com a coluna aberta, fecha e entra no conteúdo do destino em foco.
- Fora do escopo: mouse/toque, tecla S, leitura da matéria e as funções de Busca, Inscrições, Biblioteca, Tempo, Configurações e Conta (os botões das telas mostram o recado).
- Navegador mínimo: Chromium 52 (build legado).

## Onde está cada coisa

| Assunto | Arquivo |
|---|---|
| Foco, teclas, abas, linhas, moldura | `src/pages/Inicio.ts` |
| Máquina de foco (zonas, menu de contexto, ☰) | `src/domain/navegacao.ts` |
| Mapa de teclas e ponte com o Android | `src/app/teclas.ts`, `src/app/ponte.ts` |
| Coluna e telas dos destinos | `src/components/navegacao/`, `src/components/conteudo/TelaDestino.ts`; telas declaradas em `src/domain/catalogo.ts` |
| Linha de cartões (virtualizada) | `src/components/conteudo/Linha.ts` |
| Regras puras (tempo relativo, texto do cartão) | `src/domain/materias.ts` |
| RSS | `src/services/` |
| Tokens visuais | `src/theme/tokens.ts` |

## Desvios da spec original

- Fonte Inter (OFL) no lugar da Söhne, pesos 500, 600 e 700. O logo usa 700, não 800.
- Sublinhado do título em foco com 2 px (Rich Text `[u]`), não 3 px.
- Aviso de erro em Medium (500), não Regular (400).
- Moldura de foco única, fixa no palco; no deslize de 180 ms o cartão passa por baixo dela.
- O ícone de "sem imagem" também aparece enquanto a foto carrega.
- Com a tecla segurada, o cartão adiantado (e o anterior, nas linhas fora de foco) só é montado quando a tecla é solta.
- O tempo relativo é recalculado a cada troca de aba, não a cada montagem de cartão.
- A piscada usa transição de alpha do Blits (duração 0 e depois 280 ms), não a Web Animations API.
