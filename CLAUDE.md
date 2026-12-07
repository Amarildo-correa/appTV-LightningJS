# appTV-LightningJS

App de TV para web com **Lightning 3 + Blits**.

Antes de escrever código ou afirmar algo sobre Blits/Lightning, leia [docs/README.md](docs/README.md): diz onde está a documentação oficial (Context7 `/lightning-js/blits`, Markdown do repo `lightning-js/blits/docs/`, app de exemplo) e o que evitar (exemplos de Lightning 2, resultados de outros "Lightning").

Componentes: não criar do zero nem usar bibliotecas de Lightning 2/Solid (`@lightningjs/ui-components`, `@lightningtv/solid-ui`). Copie os de [lightning-js/blits-components](https://github.com/lightning-js/blits-components) (Button, List, Grid, Keyboard etc.) e os de mídia do [blits-example-app](https://github.com/lightning-js/blits-example-app) (Card, Poster, Hero, Row) para `src/components/`.
Depois ajuste ao design system com base no diretório `disposable-base`.
