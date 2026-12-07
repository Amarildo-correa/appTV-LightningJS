/**
 * Reescala o palco quando a viewport muda com o app aberto (janela do navegador
 * redimensionada, troca de resolução ou de densidade na TV). Na abertura a escala vem de
 * `configuracao.ts`; aqui só se repete o cálculo e se aplica no renderizador.
 */
import { escalaDoPalco } from '../domain/escala.ts'

interface OpcoesDeEscala {
  deviceLogicalPixelRatio: number
  devicePhysicalPixelRatio: number
}

/** O pedaço do `RendererMain` (Lightning 3) usado aqui. */
interface Renderizador {
  setOptions(opcoes: OpcoesDeEscala): void
}

const ehRenderizador = (valor: unknown): valor is Renderizador =>
  typeof valor === 'object' &&
  valor !== null &&
  typeof (valor as { setOptions?: unknown }).setOptions === 'function'

/**
 * O Blits não expõe o renderizador: o `Launch` não o devolve e o `exports` do pacote fecha o
 * `src/launch.js`. Cada componente, porém, tem uma função interna sob `Symbol('renderer')`
 * que o devolve. Procura-se pelo texto do símbolo (`description` não existe no Chrome 52).
 * Devolve null se uma versão futura do Blits mudar isso: o app segue com a escala da abertura.
 */
export const renderizadorDo = (componente: object): Renderizador | null => {
  for (let alvo: object | null = componente; alvo !== null; alvo = Object.getPrototypeOf(alvo)) {
    const simbolos = Object.getOwnPropertySymbols(alvo)
    for (let i = 0; i < simbolos.length; i++) {
      if (String(simbolos[i]) !== 'Symbol(renderer)') continue
      const obter: unknown = (alvo as Record<symbol, unknown>)[simbolos[i]]
      const renderizador: unknown = typeof obter === 'function' ? (obter as () => unknown)() : null
      if (ehRenderizador(renderizador)) return renderizador
    }
  }
  return null
}

/** Espera a janela parar de mudar antes de reescalar (arrastar a borda dispara dezenas de eventos). */
const ESPERA_MS = 150

/**
 * Passa a ouvir o `resize` da janela e reescala o palco 1920×1080. Devolve a função que para
 * de ouvir. Parado, não custa nada; cada troca de escala recria o buffer do canvas.
 */
export const acompanharViewport = (renderizador: Renderizador): (() => void) => {
  let fatorAtual = escalaDoPalco(window.innerWidth, window.innerHeight, 1920, 1080).fator
  let espera: ReturnType<typeof setTimeout> | undefined

  const aplicar = (): void => {
    const escala = escalaDoPalco(window.innerWidth, window.innerHeight, 1920, 1080)
    if (escala.fator === fatorAtual) return
    fatorAtual = escala.fator
    renderizador.setOptions({
      deviceLogicalPixelRatio: escala.fator,
      devicePhysicalPixelRatio: escala.qualidade,
    })
  }
  const aoMudar = (): void => {
    if (espera !== undefined) clearTimeout(espera)
    espera = setTimeout(aplicar, ESPERA_MS)
  }

  window.addEventListener('resize', aoMudar)
  return () => {
    window.removeEventListener('resize', aoMudar)
    if (espera !== undefined) clearTimeout(espera)
  }
}
