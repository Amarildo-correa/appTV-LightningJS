/// <reference types="vite/client" />

import { defineConfig } from 'vite'
import legacy from '@vitejs/plugin-legacy'
// @ts-expect-error: o pacote não publica tipos para o plugin do Vite
import blitsVitePlugins from '@lightningjs/blits/vite'

// Navegador mais antigo suportado: Chromium 52 (ver docs/desempenho.md).
// O renderer do Lightning 3 pede este plugin para navegadores sem ES modules
// (o Chrome só os tem a partir do 61). O fetch existe desde o Chrome 42, então
// o polyfill whatwg-fetch do guia do renderer (escrito para o Chrome 38) não entra.
const ALVO_LEGADO = ['chrome >= 52']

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
  ].filter(Boolean),
  // Só o backend WebGL no bundle: o Canvas não é usado (ver docs/desempenho.md).
  blits: {
    renderMode: 'webgl',
  },
  resolve: {
    mainFields: ['browser', 'module', 'jsnext:main', 'jsnext'],
  },
  build: {
    // Saída moderna: ES2019 (recomendado no guia de navegadores do renderer).
    target: 'es2019',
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
