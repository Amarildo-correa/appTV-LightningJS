/**
 * Configurações de launch do Blits, escolhidas para TV de entrada
 * (justificativas em docs/desempenho.md).
 */
import type { Settings } from '@lightningjs/blits'

import { escalaDoPalco } from '../domain/escala.ts'
import { TECLAS } from './teclas.ts'
import { cor, fonte } from '../theme/tokens.ts'

const dev = import.meta.env.DEV

/** `?fps=1` mostra o FPS no console; `?narrador=1` liga a leitura em voz alta; `?inspetor=1` (dev). */
const parametro = (nome: string): boolean =>
  typeof location !== 'undefined' && new RegExp('[?&]' + nome + '=1').test(location.search)

// Viewport em px CSS (já descontada a densidade): 1920×1080 numa TV a 160 dpi, 960×540 a 320.
const escala = escalaDoPalco(
  typeof window === 'undefined' ? 1920 : window.innerWidth,
  typeof window === 'undefined' ? 1080 : window.innerHeight,
  1920,
  1080
)

export const configuracao: Settings = {
  w: 1920,
  h: 1080,
  // A tela é desenhada em 1920×1080 e o canvas é escalado para caber inteiro na viewport
  // (o padrão do Blits só acerta alturas exatas, como 720 ou 1080, e corta as outras).
  // O buffer nunca passa de 1920×1080: menos pixels para o GPU preencher.
  pixelRatio: escala.fator,
  renderQuality: escala.qualidade,
  debugLevel: dev ? 1 : 0,
  canvasColor: cor.fundo,
  defaultFont: fonte.media,
  // Texto MSDF: um atlas por peso, desenhado em quads com um shader só. O Canvas criaria
  // uma textura por bloco de texto (cerca de 60 na tela), caro em memória de GPU.
  fonts: [
    { family: fonte.media, type: 'msdf', file: 'fonts/Inter-Medium.ttf' },
    { family: fonte.semi, type: 'msdf', file: 'fonts/Inter-SemiBold.ttf' },
    { family: fonte.negrito, type: 'msdf', file: 'fonts/Inter-Bold.ttf' },
  ],
  keymap: TECLAS,
  // Proxy existe desde o Chrome 49; dentro do alvo (Chromium 52).
  reactivityMode: 'Proxy',
  // Teto de memória de textura. Cada foto (1170×700, a URL é assinada e não aceita outro
  // tamanho) ocupa ~3,3 MB; com a virtualização ficam ~8 visíveis (~27 MB). 96 MB deixa
  // folga para as fontes e ícones e força a limpeza antes de estourar em TV de 128–256 MB.
  gpuMemory: {
    max: 96,
    target: 0.7,
    cleanupInterval: 5000,
    baseline: 24,
    strict: false,
  },
  // Pré-carrega o que está até 100 px fora da tela (a ponta do 3º cartão, a linha de baixo).
  viewportMargin: 100,
  // Decodificação de imagens em Web Workers (createImageBitmap, Chrome 52+). Dois bastam
  // em CPU de 2–4 núcleos sem disputar com a thread principal.
  webWorkersLimit: 2,
  // Limite de processamento de texturas por quadro: protege a animação dos trilhos.
  textureProcessingTimeLimit: 8,
  multithreaded: false,
  fpsInterval: parametro('fps') ? 1000 : 0,
  // Inspetor (espelho dos nós no DOM) só no dev e com ?inspetor=1: custa memória e CPU, e o
  // texto espelhado aparece por cima do canvas nos screenshots.
  inspector: dev && parametro('inspetor'),
  announcer: parametro('narrador'),
  enableMouse: false,
}
