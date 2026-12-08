/// <reference types="vite/client" />

import { readdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig } from 'vite'
import legacy from '@vitejs/plugin-legacy'
// @ts-expect-error: o pacote não publica tipos para o plugin do Vite
import blitsVitePlugins from '@lightningjs/blits/vite'

// Navegador mais antigo suportado: Chromium 52 (ver docs/desempenho.md).
// O renderer do Lightning 3 pede este plugin para navegadores sem ES modules
// (o Chrome só os tem a partir do 61). O fetch existe desde o Chrome 42, então
// o polyfill whatwg-fetch do guia do renderer (escrito para o Chrome 38) não entra.
const ALVO_LEGADO = ['chrome >= 52']

/**
 * Tira do build o charset (.config.json), que só serve para o plugin do Blits gerar o
 * atlas MSDF. O .ttf fica: é a web font do renderer Canvas (fallback sem WebGL).
 */
const semFontesFonte = {
  name: 'read-on-tv:sem-fontes-fonte',
  apply: 'build' as const,
  closeBundle() {
    const pasta = join('dist', 'fonts')
    for (const arquivo of readdirSync(pasta)) {
      if (/\.config\.json$/.test(arquivo)) rmSync(join(pasta, arquivo))
    }
  },
}

export default defineConfig(({ command }) => ({
  base: './',
  plugins: [
    ...blitsVitePlugins,
    // O plugin legacy só faz sentido no build: no dev usamos um navegador moderno.
    command === 'build' &&
      legacy({
        targets: ALVO_LEGADO,
        // Só o bundle legado (SystemJS + core-js) é necessário para o 52;
        // navegadores modernos recebem o bundle ES normal.
        modernPolyfills: false,
        renderLegacyChunks: true,
      }),
    semFontesFonte,
  ].filter(Boolean),
  // Sem `blits.renderMode`: os dois backends entram no bundle. WebGL é o padrão e o Canvas
  // é o fallback quando o aparelho não tem WebGL (src/app/webgl.ts, docs/desempenho.md).
  resolve: {
    mainFields: ['browser', 'module', 'jsnext:main', 'jsnext'],
  },
  build: {
    // O alvo do build é definido pelo plugin legacy (targets acima).
    sourcemap: false,
    reportCompressedSize: false,
  },
  esbuild: {
    target: 'es2020',
    // Logs de depuração fora do build de produção.
    drop: command === 'build' ? ['debugger'] : [],
    pure: command === 'build' ? ['console.log', 'console.debug', 'console.info'] : [],
  },
  server: {
    fs: { allow: ['..'] },
  },
  worker: {
    format: 'es',
  },
}))
