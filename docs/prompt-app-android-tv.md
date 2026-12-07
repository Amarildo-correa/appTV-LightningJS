# Prompt: Read on TV como app Android TV / Google TV

Cole o texto abaixo numa nova sessão do Claude Code, na raiz do repositório.

---

Transforme `tools/emulador-webview/` (hoje um WebView em Java, compilado sem Gradle, só para testes) em um app Android TV / Google TV de verdade, em **Kotlin**, com uma **Activity** e um **WebView direto** (sem Compose e sem Leanback), que roda o Read on TV.

- O app web é o `dist/` deste repositório. Empacote-o nos assets do APK e sirva pelo `WebViewAssetLoader` (`androidx.webkit`), para abrir offline. O RSS continua vindo da rede.
- Projeto Gradle (Kotlin DSL, catálogo de versões), com as versões de SDK do meu `CLAUDE.md` global. Confira na documentação atual o que o Play exige de um app de TV (leia o *TV app quality*) e a política sobre apps que só mostram um site.
- Deixe só o essencial: tela cheia, foco no WebView ao abrir, Voltar funcionando, e uma mensagem simples quando o WebView falhar. Sem interface JavaScript nativa; depuração do WebView só em build de debug.
- Mantenha a forma de medir no emulador (`abrir.sh`, `medir.mjs`) funcionando com o novo app. Atenção ao AVD com densidade 320, que corta o palco de 1920×1080 (veja o README atual). Teste no `GoogleTV_16` e no `GoogleTV_Limited_Hardware`.
- Atualize o README, o `CLAUDE.md` do projeto e o `.gitignore` no que mudar. Não faça commit sem eu pedir.

Se algo for ambíguo ou tiver mais de um caminho razoável, decida pelo mais simples e me diga.
