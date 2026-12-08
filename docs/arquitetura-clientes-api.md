# Arquitetura futura — clientes e API

Direção planejada para o Read on TV crescer como os apps de TV das grandes plataformas (Netflix, YouTube, Prime Video): clientes leves, que falam com uma API própria por um contrato **OpenAPI** (REST, JSON), com cache e pré-carga do próximo conteúdo provável.
Ainda não está implementado. Hoje o app lê direto os feeds RSS da Agência Brasil (veja "Estado atual").

## Estado atual

- **Cliente web** (Lightning 3 + Blits): uma SPA carregada uma vez. O router do Blits troca só a tela, com rotas em hash (`#/` e `#/materia/:id`, em `src/App.ts`).
- **Dados:** `src/services/agenciaBrasil.ts` baixa os 12 feeds RSS (XML) de uma vez, junta, tira duplicatas e distribui por editoria no cliente (`src/domain/materias.ts`).
- **App Android TV** (`android/`): uma WebView que carrega o cliente web do GitHub Pages, mais o deep link `readontv://materia/<id>` e o Watch Next.
- **Coluna de navegação:** só o Início tem conteúdo. Busca, Inscrições, Biblioteca, Tempo, Configurações e Conta têm tela provisória, sem fonte de dados.

Limites desse modelo:
- Cada TV baixa e processa 12 arquivos XML, mesmo para mostrar 10 cartões. Isso pesa em CPU e rede fraca.
- As regras (prioridade de feed, duplicatas, editoria) ficam no cliente: mudar uma regra exige publicar o cliente de novo.
- Não há onde pendurar busca, conta, inscrições ou tempo.
- As fotos chegam no tamanho original (1170×700, ~3,3 MB de GPU cada; veja `docs/desempenho.md`).

## Visão

```
 TV (web/Lightning)   Android TV (WebView ou nativo)   outros clientes
          \                    |                         /
           \__________ contrato OpenAPI (REST, JSON) ___/
                               |
                    API do Read on TV (BFF)
                    cache HTTP + CDN na frente
                               |
       RSS da Agência Brasil · previsão do tempo · busca · contas
```

1. **Um contrato, vários clientes.** Todo cliente fala com a mesma API, descrita num arquivo OpenAPI versionado no repositório.
2. **A API entrega a tela pronta** (*backend for frontend*): o que cada tela precisa vem numa chamada, já no formato de exibição.
3. **O cliente só exibe e navega:** foco, teclas, animação e cache. Regras de conteúdo ficam no servidor.

## Contrato OpenAPI

- **Fonte da verdade:** um arquivo `openapi.yaml` (OpenAPI 3.1), revisado como código. Mudou o contrato, muda o arquivo primeiro.
- **REST + JSON**, recursos por substantivo, só `GET` para leitura. Escrita (inscrições, biblioteca, conta) por `POST`/`PUT`/`DELETE` quando existir login.
- **Versão na URL** (`/v1/...`). Campo novo é opcional e não quebra cliente antigo. Remover ou mudar um campo exige `/v2`, mantendo `/v1` enquanto houver TV usando.
- **Tipos gerados** do contrato para o TypeScript do cliente (e para o Kotlin, se houver cliente nativo), em vez de escritos à mão. A regra do projeto continua: a resposta entra como `unknown` e passa por validação antes de virar tipo de `src/domain/tipos.ts`.
- **Erros** num formato único (`application/problem+json`, RFC 9457): `type`, `title`, `status`, `detail`. O cliente mostra o mesmo recado de erro para qualquer tela.
- **Paginação por cursor** (`?cursor=...`), não por página numerada: o feed muda o tempo todo e a página numerada repete ou pula itens.

### Rascunho de recursos

| Recurso | Para quê |
|---|---|
| `GET /v1/telas/inicio` | Abas, trilhos e os primeiros cartões de cada um, prontos para exibir |
| `GET /v1/abas/{id}?cursor=` | Mais cartões de uma aba (rolagem do trilho) |
| `GET /v1/materias/{id}` | Matéria completa (título, texto, foto, data, editoria) |
| `GET /v1/busca?q=&cursor=` | Busca nas matérias |
| `GET /v1/tempo?local=` | Previsão e ícone do Tempo pela localidade |
| `GET /v1/conta`, `/v1/inscricoes`, `/v1/biblioteca` | Itens da conta, quando houver login |

Exemplo de cartão já pronto para exibir (o cliente não formata nada):

```json
{
  "id": "1711481",
  "titulo": "Título da matéria",
  "apoio": "POLÍTICA | há 12 min",
  "imagem": "https://img.exemplo/1711481?w=560&h=280",
  "destino": "/materia/1711481"
}
```

`destino` é a rota neutra, sem `#`: cada cliente a converte para o seu formato (hash, caminho ou rota nativa).

### Tela dirigida pelo servidor (opcional)

Num passo seguinte, `GET /v1/telas/inicio` pode descrever também **quais trilhos aparecem e em que ordem** (ex.: "Destaques", "Mais lidas", uma editoria), com um tipo de componente por trilho que o cliente já sabe desenhar. Assim é possível mudar a vitrine sem publicar cliente. O cliente ignora tipos que não conhece, para continuar funcionando com contratos mais novos.

## Cache

Em camadas, da mais barata para a mais cara:

1. **Memória do cliente:** um cache pequeno (LRU) de respostas e cartões por URL. Voltar para uma aba ou matéria já vista não faz rede.
2. **HTTP:** a API responde com `Cache-Control` (ex.: `max-age=60, stale-while-revalidate=300` para listas; mais longo para matéria e imagem) e `ETag`. Uma revalidação devolve `304` sem corpo.
3. **CDN** na frente da API e das imagens: a maioria das TVs pede a mesma tela inicial, servida pela borda sem tocar no servidor.
4. **Servidor:** guarda o resultado dos feeds RSS já processados e atualiza a cada poucos minutos, em vez de ler a Agência Brasil a cada pedido.

Estratégia de exibição: **mostrar o que está em cache na hora e atualizar por baixo** (*stale-while-revalidate*). A TV nunca espera rede para mostrar algo que já viu.

## Pré-carga do próximo conteúdo provável

A TV é navegada por foco, então o próximo passo do usuário é previsível:

- **Cartão em foco:** pré-carregar `GET /v1/materias/{id}` (e a foto grande) depois de o foco parar ~300 ms nele. O atraso evita disparar pedido a cada tecla segurada (veja a regra da tecla segurada em `docs/desempenho.md`).
- **Vizinhos:** os 1 ou 2 cartões à direita do foco e o primeiro da linha de baixo.
- **Abas ao lado:** a primeira página das abas vizinhas da aba atual.
- **Fim do trilho:** pedir a próxima página quando faltarem poucos cartões.
- **Limites:** no máximo 2 pedidos de pré-carga ao mesmo tempo, sempre com prioridade abaixo do que está na tela. Resultados que chegarem tarde e não servirem mais são descartados. No Chrome 52 não há `AbortController`, então "cancelar" é ignorar a resposta (ou usar `XMLHttpRequest.abort()`).
- **Memória de GPU:** pré-carregar foto conta para o teto de `gpuMemory` (96 MB). Só pré-carregar imagens que a tela vai mostrar logo.

## Imagens

- Servidas por CDN **no tamanho da tela** (`?w=&h=`), em vez da foto original. O renderer não redimensiona: uma foto do tamanho do cartão gasta uma fração da memória de GPU.
- Formato que o navegador mínimo decodifica (JPEG; WebP já funciona no Chrome 52).

## Rotas e deep links

- **Decisão: manter o hash no cliente de TV**, mesmo com servidor próprio. É o que faz a referência do projeto, o app de TV do YouTube (`youtube.com/tv#/...`), e mantém o router do Blits sem patch. A seção sobre URLs sem `#` abaixo fica só como registro da alternativa.
- **Cliente web:** continua com rotas em **hash**. O Chrome 52 tem History API (`pushState`), mas URLs como `/materia/123` exigem que o servidor devolva o `index.html` para qualquer caminho, o que o GitHub Pages não faz (dá 404 ao recarregar) e que não existe num pacote de TV em `file://`. Com hash, a parte depois do `#` nunca vai ao servidor. O `destino` de cada cartão vem da API como rota neutra.
- **URLs sem `#` com servidor próprio** (VPS + domínio no Cloudflare): o servidor passa a devolver o `index.html` para qualquer caminho (no Nginx, `try_files $uri /index.html;`), e recarregar `/materia/123` funciona. Falta o router: o do Blits (2.17) só usa `location.hash`. A troca fica em três pontos: ler `location.pathname`, navegar com `history.pushState` e ouvir `popstate` em vez de `hashchange`. De preferência, como contribuição de um "modo history" ao Blits, em vez de um patch local. Pacotes de TV que rodem de `file://` (Tizen, webOS empacotados) continuam precisando de hash; TVs que carregam o app do domínio (como a WebView do Android) funcionam sem `#`.
- **Android:** o deep link `readontv://materia/<id>` e o Watch Next apontam para a mesma rota (`#/materia/<id>`), e a matéria vem de `GET /v1/materias/{id}`.
- **Cliente nativo futuro** (Compose for TV): pilha de telas do Navigation Compose, com as mesmas rotas mapeadas para os mesmos recursos da API. Muda a camada de exibição, o contrato não.

## Requisitos para TV fraca

- **Respostas pequenas:** só os campos que a tela usa; `gzip`/`br` ligados na API.
- **Poucas chamadas por tela:** a tela inicial em **uma** chamada.
- **Nada de processamento pesado no cliente:** sem parse de XML, ordenação ou deduplicação na TV.
- **Funciona sem rede:** com cache, a última tela vista aparece; sem cache, o recado de erro com "tentar de novo".
- **APIs do Chrome 52:** `fetch`, `Promise` e JSON servem. Nada de `AbortController`, `Promise.allSettled` ou `structuredClone`.

## Perfil de aparelho

Objetivo: o app ficar fluido em TV fraca e antiga sem empobrecer a TV boa. Em vez de cada componente decidir sozinho, o app calcula **um perfil** ao abrir e todo o resto consulta esse perfil.

```
perfil = 'fraco' | 'medio' | 'forte'
```

O ponto de partida já existe: `qualidadeDoBuffer` em `src/domain/escala.ts` escolhe o `renderQuality` pelo `devicePixelRatio` e pelos núcleos, com `?qualidade=<n>` vencendo. O perfil generaliza essa regra para o resto do app.

### De onde vem o perfil

Da fonte mais confiável para a menos:

1. **Pedido explícito:** `?perfil=fraco|medio|forte` vence tudo (testes e suporte), como já faz `?qualidade=`.
2. **Detecção de recurso** (o que o aparelho sabe fazer): testar o recurso em si, nunca deduzir pelo user agent. Ex.: `typeof IntersectionObserver`, suporte a WebP, tamanho máximo de textura do WebGL (`MAX_TEXTURE_SIZE`).
3. **Capacidade declarada** (quanto ele aguenta), com APIs que existem no Chrome 52:
   - `navigator.hardwareConcurrency`: núcleos lógicos.
   - `devicePixelRatio` e tamanho da viewport: painel 1080p ou 4K.
   - `navigator.deviceMemory` **não** existe no Chrome 52 (chegou no 63): usar só quando houver, nunca como requisito.
4. **Medição curta na abertura:** o tempo dos primeiros quadros com a tela inicial parada (`requestAnimationFrame` + `performance.now()`), numa janela de 1 a 2 s sem interação. Serve para rebaixar um aparelho que declarou mais do que entrega.
5. **User agent, só para exceções conhecidas:** uma lista curta de modelos com problema comprovado ("na TV X, rebaixar para fraco"). Nunca como regra principal: o user agent pode mentir, não diz quanto o chip aguenta e a lista envelhece todo ano.

Regra de partida (a calibrar em aparelho real):

| Perfil | Critério |
|---|---|
| `fraco` | menos de 4 núcleos, **ou** primeiros quadros acima de ~25 ms, **ou** modelo da lista de exceções |
| `forte` | 4 núcleos ou mais, painel com `devicePixelRatio` ≥ 2 e primeiros quadros abaixo de ~12 ms |
| `medio` | o resto |

### O que cada perfil muda

| Recurso | `fraco` | `medio` | `forte` |
|---|---|---|---|
| `renderQuality` (buffer do canvas) | 1 (1920×1080 no máximo) | regra atual de `escala.ts` | até 1,5 em 4K |
| Animações de foco e de trilho | curtas ou cortadas; sem pulso nem piscar | normais | normais |
| Cartões montados por trilho | só os visíveis + 1 | visíveis + 2 | visíveis + 3 |
| Linhas virtualizadas acima e abaixo | 1 | 1 | 2 |
| `gpuMemory` (teto) | menor que os 96 MB atuais | 96 MB | 96 MB ou mais |
| Imagens pedidas à CDN | tamanho do cartão, qualidade JPEG menor | tamanho do cartão | tamanho do cartão × `renderQuality` |
| Pré-carga | só a matéria em foco, 1 pedido por vez | vizinhos, 2 pedidos | vizinhos e abas ao lado, 2 pedidos |
| Tecla segurada | prop `enxuta` (já existe) | `enxuta` | `enxuta` |
| Efeitos (sombra, desfoque, gradiente animado) | nenhum | só estáticos | todos |

O que vale para todos os perfis continua em `docs/desempenho.md` (sem componente por cartão, moldura de foco única, texto do cartão pronto). O perfil só ajusta o que tem custo variável.

### Adaptação durante o uso

- **Só rebaixa, nunca sobe na mesma sessão:** se a navegação passar a perder quadros de forma contínua (não um pico isolado), o app desce um nível e fica nele. Subir e descer em sequência deixaria a tela instável.
- **Lembra o resultado:** o perfil calculado fica no `localStorage` (com `try/catch`, que pode falhar) junto da versão do app; na próxima abertura começa dele, sem medir de novo. Muda de versão, mede de novo.

### No servidor

- A API pode receber o perfil do cliente (cabeçalho, ex. `X-Perfil: fraco`) para ajustar o tamanho das imagens e quantos itens mandar por trilho. O cliente decide o perfil; o servidor só obedece.
- Se alguma resposta variar pelo user agent ou pelo perfil, ela leva `Vary` com esse cabeçalho, para o cache e a CDN não entregarem a versão de uma TV para outra.
- *Client Hints* (`Sec-CH-UA-*`) só existem a partir do Chrome 89: TVs antigas não mandam. Não depender deles.

### Como testar

- Forçar cada perfil com `?perfil=` e conferir o que muda, sem precisar de aparelho.
- Calibrar os limites da regra (núcleos, milissegundos) em TV real fraca e no Chromium 52, uma vez, e registrar os números em `docs/desempenho.md`.

## Observabilidade

- Cada resposta leva um id de requisição (cabeçalho) que o cliente registra em caso de erro.
- Medir no cliente o tempo até a primeira tela útil e a taxa de acerto do cache e da pré-carga. Só manter a pré-carga que de fato é usada.
- Registrar o perfil de cada sessão e quantas foram rebaixadas durante o uso: mostra se a regra do perfil está acertando.

## Caminho de migração

1. Escrever o `openapi.yaml` com `telas/inicio`, `abas/{id}` e `materias/{id}`, reproduzindo o que o cliente monta hoje dos feeds.
2. Subir a API (BFF) lendo os mesmos RSS no servidor, com cache e CDN na frente.
3. Trocar `src/services/agenciaBrasil.ts` por um serviço que chama a API, mantendo os tipos de `src/domain/tipos.ts`. As páginas e os componentes não mudam.
4. Ligar cache em memória e pré-carga no cliente.
5. Perfil de aparelho: começar pela regra de `escala.ts` e por `?perfil=`, depois ligar os ajustes da tabela um a um. Não depende da API e pode vir antes dela.
6. Imagens redimensionadas pela CDN.
7. Dar conteúdo aos destinos da coluna, um por vez (Busca, Tempo, depois os que dependem de conta).
