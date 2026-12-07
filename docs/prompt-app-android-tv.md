# Prompt: Read on TV como app Android TV / Google TV

Cole o texto abaixo numa nova sessão do Claude Code, na raiz do repositório.

---

Transforme `tools/emulador-webview/` (hoje um WebView em Java, compilado sem Gradle, só para testes) em um app Android TV / Google TV de verdade, em **Kotlin**, com uma **Activity** e um **WebView direto** (sem Compose e sem Leanback), que roda o Read on TV. O app fica em `android/` (raiz do repositório), com `abrir.sh`, `medir.mjs` e o README de teste em `android/tools/`; `tools/emulador-webview/` é removido. Exponha os comandos no `package.json` como `npm run android:build` (gera o `dist/` e o APK), `android:abrir` e `android:medir`.

- O app web é o `dist/` deste repositório. Empacote-o nos assets do APK e sirva pelo `WebViewAssetLoader` (`androidx.webkit`), para abrir offline. O RSS continua vindo da rede.
- Projeto Gradle (Kotlin DSL, catálogo de versões), com as versões de SDK do meu `CLAUDE.md` global. Confira na documentação atual o que o Play exige de um app de TV (leia o *TV app quality*) e a política sobre apps que só mostram um site.
- Deixe só o essencial: tela cheia, foco no WebView ao abrir, Voltar funcionando, e uma mensagem simples quando o WebView falhar. Sem interface JavaScript nativa; depuração do WebView só em build de debug.
- O Read on TV já se ajusta a qualquer viewport e densidade (palco 1920×1080 escalado e centrado, reescalado ao vivo no resize). Declare na Activity `configChanges` com `density`, `screenSize`, `smallestScreenSize` e `screenLayout`, para uma troca de resolução ou densidade não recriar a Activity e recarregar a página.
- No código do Read on TV (`src/`, que vai no `dist/` dentro do APK), adapte a qualidade do buffer à TV (`renderQuality` em `src/domain/escala.ts`, hoje fixo em no máximo 1920×1080): em painel com dpr ≥ 2 e `navigator.hardwareConcurrency` ≥ 4, `renderQuality = Math.min(devicePixelRatio, 1.5)` (TV 4K: buffer 2880×1620); nos demais, como está. Vale também no resize ao vivo (`src/app/redimensionar.ts`). Aceite `?qualidade=<n>` para forçar. Cubra a regra com teste.
- Mantenha `abrir.sh` e `medir.mjs` funcionando com o novo app: só no build de debug, aceite uma URL pelo intent (o `abrir.sh` aponta para o preview do PC); o release abre só os assets. Teste no `GoogleTV_16` e no `GoogleTV_Limited_Hardware`, nas densidades 160 e 320, e troque a densidade com o app aberto (a página não deve recarregar).
- Atualize o README, o `CLAUDE.md` do projeto e o `.gitignore` no que mudar.

Se algo for ambíguo ou tiver mais de um caminho razoável, decida pelo mais simples.
