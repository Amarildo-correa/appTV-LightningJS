/**
 * Detecção de WebGL antes do launch (detecção de recurso, docs/arquitetura-clientes-api.md).
 *
 * O renderer só cria o contexto dentro do `Blits.Launch` e, se falhar, lança
 * "Unable to create WebGL context" e a tela fica vazia. Isso acontece em TV de entrada
 * com o WebGL na lista de bloqueio do Chromium (GPU ou driver recusados) e no emulador
 * GoogleTV_Limited_Hardware. Sem WebGL, o app sobe no renderer Canvas (src/app/configuracao.ts).
 * Se o WebGL falhar depois (na criação pelo renderer ou com o app aberto), recarrega em Canvas.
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

/** Mesmo prazo do renderer para recuperar o contexto (`contextRestoreTimeout`, padrão 10 s). */
const ESPERA_RECUPERAR_MS = 10000

/** Recarrega o app no renderer Canvas (`?canvas=1`), na mesma rota. */
export function abrirEmCanvas(): void {
  const separador = location.search ? '&' : '?'
  location.replace(location.pathname + location.search + separador + 'canvas=1' + location.hash)
}

/**
 * WebGL que falha depois de aberto: o renderer tenta recuperar o contexto sozinho; se não
 * voltar no prazo dele, o app recarrega em Canvas. Os ouvintes não chamam `preventDefault`
 * (o renderer já chama) e não interferem na recuperação.
 */
export function vigiarWebGL(alvo: HTMLElement | null): void {
  const canvas = alvo ? alvo.querySelector('canvas') : null
  if (!canvas) return
  let espera = 0
  canvas.addEventListener('webglcontextlost', () => {
    window.clearTimeout(espera)
    espera = window.setTimeout(abrirEmCanvas, ESPERA_RECUPERAR_MS)
  })
  canvas.addEventListener('webglcontextrestored', () => window.clearTimeout(espera))
}
