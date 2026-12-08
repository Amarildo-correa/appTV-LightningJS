/**
 * Detecção de WebGL antes do launch (detecção de recurso, docs/arquitetura-clientes-api.md).
 *
 * O renderer só cria o contexto dentro do `Blits.Launch` e, se falhar, lança
 * "Unable to create WebGL context" e a tela fica vazia. Isso acontece em TV de entrada
 * com o WebGL na lista de bloqueio do Chromium (GPU ou driver recusados) e no emulador
 * GoogleTV_Limited_Hardware. Sem WebGL, o app sobe no renderer Canvas (src/app/configuracao.ts).
 */

interface PerdaDeContexto {
  loseContext(): void
}

/** Mesmo pedido do renderer (webgl, depois experimental-webgl); o contexto de teste é liberado. */
export function temWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas')
    const gl =
      canvas.getContext('webgl') ||
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null)
    if (!gl) return false
    // O Chromium limita os contextos vivos: devolve este antes do renderer criar o seu.
    const perda = gl.getExtension('WEBGL_lose_context') as PerdaDeContexto | null
    if (perda) perda.loseContext()
    return true
  } catch {
    return false
  }
}
