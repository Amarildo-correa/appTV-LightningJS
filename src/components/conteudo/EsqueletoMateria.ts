import Blits from '@lightningjs/blits'

import { esqueletoMateria as m } from '../../theme/tokens.ts'

/**
 * Esqueleto da matéria enquanto o RSS não chega: retângulos estáticos em `neutro` (tokens
 * `esqueletoMateria`), nas mesmas posições do `#esqueleto-materia` do index.html. Desenho
 * próprio: não segue o título nem o botão da tela real.
 */
const blocos: { id: number; x: number; y: number; w: number; h: number }[] = []
const bloco = (x: number, y: number, w: number, h: number) =>
  blocos.push({ id: blocos.length, x, y, w, h })

for (let i = 0; i < m.titulo.larguras.length; i++) {
  bloco(m.titulo.x, m.titulo.y + i * m.titulo.passo, m.titulo.larguras[i], m.titulo.h)
}
bloco(m.apoio.x, m.apoio.y, m.apoio.w, m.apoio.h)
bloco(m.foto.x, m.foto.y, m.foto.w, m.foto.h)
for (let i = 0; i < m.texto.linhas; i++) {
  const ultima = i === m.texto.linhas - 1
  bloco(m.texto.x, m.texto.y + i * m.texto.passo, ultima ? m.texto.ultima : m.texto.w, m.texto.h)
}

export default Blits.Component('EsqueletoMateria', {
  template: `
    <Element>
      <Element
        :for="b in $blocos"
        key="$b.id"
        x="$b.x"
        y="$b.y"
        w="$b.w"
        h="$b.h"
        color="$$theme.get('cor.neutro')"
      />
    </Element>
  `,
  state() {
    return {
      blocos,
    }
  },
})
