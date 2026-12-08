import { test } from 'node:test'
import assert from 'node:assert/strict'

import {
  ABAS,
  ABA_INICIAL,
  ACOES_CARTAO,
  AVISO_EM_DESENVOLVIMENTO,
  NAV,
  NAV_INICIO,
  TELAS,
  TELAS_POR_NAV,
} from '../src/domain/catalogo.ts'
import {
  juntarFeeds,
  montarLinhas,
  paraCartao,
  materiasPorAba,
  rotuloEditoria,
} from '../src/domain/materias.ts'
import type { ContextoFoco, Efeito, EstadoFoco, Tecla } from '../src/domain/tipos.ts'
import { tempoRelativo } from '../src/domain/tempo.ts'
import { estadoInicial, proximoFoco, avisoAcao } from '../src/domain/navegacao.ts'

const m = (id: string, data: number, editoria = 'geral', titulo = 't' + id) => ({
  titulo,
  id,
  imagem: '',
  data,
  editoria,
})

test('abas: Política e Economia antes de Últimas, que é a inicial', () => {
  assert.deepEqual(
    ABAS.slice(0, 4).map((a) => a.rotulo),
    ['Política', 'Economia', 'Últimas', 'Saúde']
  )
  assert.equal(ABA_INICIAL, 2)
  assert.equal(ABAS.length, 12)
})

test('juntarFeeds: descarta sem título ou sem id, deduplica pela prioridade e ordena por data', () => {
  const feeds = [
    [m('a', 10, 'politica'), m('b', 30, 'politica', '')],
    [m('a', 10, 'geral'), m('c', 20, 'geral'), m('d', NaN, 'geral'), m('', 5, 'geral')],
  ]
  const r = juntarFeeds(feeds)
  assert.deepEqual(
    r.map((x) => x.id),
    ['c', 'a', 'd']
  )
  assert.equal(r[1].editoria, 'politica')
})

test('montarLinhas: blocos de 10; sobra < 3 entra na anterior', () => {
  const itens = Array.from({ length: 22 }, (_, i) => m('x' + i, i))
  const linhas = montarLinhas(itens, 'todas')
  assert.deepEqual(
    linhas.map((l) => l.itens.length),
    [10, 12]
  )
  assert.equal(linhas[1].id, 'todas-1')
  assert.deepEqual(
    montarLinhas(itens.slice(0, 13), 'p').map((l) => l.itens.length),
    [10, 3]
  )
  assert.deepEqual(montarLinhas([], 'p'), [])
})

test('materiasPorAba: Últimas tem tudo; ultimasnoticias só em Últimas', () => {
  const todas = [m('a', 3, 'saude'), m('b', 2, 'ultimasnoticias'), m('c', 1, 'geral')]
  const p = materiasPorAba(todas)
  assert.equal(p.todas.length, 3)
  assert.deepEqual(
    p.saude.map((x) => x.id),
    ['a']
  )
  assert.equal(p.ultimasnoticias, undefined)
  assert.equal(rotuloEditoria('direitos-humanos'), 'DIREITOS HUMANOS')
  assert.equal(rotuloEditoria('ultimasnoticias'), '')
})

test('tempoRelativo', () => {
  const agora = Date.UTC(2026, 11, 7, 12, 0)
  const min = 60000
  assert.equal(tempoRelativo(agora - 20000, agora), 'agora')
  assert.equal(tempoRelativo(agora - 12 * min, agora), 'há 12 min')
  assert.equal(tempoRelativo(agora - 3 * 60 * min, agora), 'há 3 h')
  assert.equal(tempoRelativo(agora - 30 * 60 * min, agora), 'ontem')
  assert.match(tempoRelativo(agora - 72 * 60 * min, agora), /^\d\d\/\d\d$/)
  assert.equal(tempoRelativo(agora + 5 * min, agora), '')
  assert.equal(tempoRelativo(NaN, agora), '')
})

const ctx: ContextoFoco = {
  tamanhos: [10, 12, 4],
  numAbas: ABAS.length,
  nav: NAV,
  navInicio: NAV_INICIO,
  telas: TELAS_POR_NAV,
  acoes: ACOES_CARTAO,
}
const ir = (e: EstadoFoco, ...teclas: Tecla[]) => {
  let r: { estado: EstadoFoco; efeito: Efeito } = { estado: e, efeito: null }
  for (const t of teclas) r = proximoFoco(r.estado, t, ctx)
  return r
}

test('foco: estado inicial nos cartões, linha 0, aba Últimas, item Início', () => {
  const e = estadoInicial(ABA_INICIAL, NAV_INICIO)
  assert.equal(e.zona, 'cartoes')
  assert.equal(e.abaSel, 2)
  assert.equal(e.navIndice, 1)
})

test('foco: cartões andam, param no último e lembram o índice por linha', () => {
  const e0 = estadoInicial(ABA_INICIAL, NAV_INICIO)
  let { estado } = ir(e0, 'right', 'right', 'down', 'right')
  assert.deepEqual(estado.indices, [2, 1])
  estado = ir(estado, 'up').estado
  assert.equal(estado.linhaAtiva, 0)
  assert.equal(estado.indices[0], 2)
  estado = ir(e0, ...Array(20).fill('right')).estado
  assert.equal(estado.indices[0], 9)
  estado = ir(e0, 'down', 'down', 'down', 'down').estado
  assert.equal(estado.linhaAtiva, 2)
})

test('foco: ← no 1º cartão abre a coluna; → no Início volta à zona anterior', () => {
  const e0 = estadoInicial(ABA_INICIAL, NAV_INICIO)
  let { estado } = ir(e0, 'left')
  assert.equal(estado.zona, 'nav')
  assert.equal(estado.zonaAnterior, 'cartoes')
  estado = ir(estado, 'right').estado
  assert.equal(estado.zona, 'cartoes')
})

test('foco: na coluna, ↑/↓ trocam o destino e param nas pontas', () => {
  const e0 = estadoInicial(ABA_INICIAL, NAV_INICIO)
  assert.equal(ir(e0, 'left', 'up').estado.navIndice, 0)
  assert.equal(ir(e0, 'left', 'up', 'up').estado.navIndice, 0)
  assert.equal(ir(e0, 'left', ...Array(9).fill('down')).estado.navIndice, NAV.length - 1)
})

test('foco: ↑ na linha 0 vai às abas; passar o foco troca a aba e zera as linhas', () => {
  const e0 = estadoInicial(ABA_INICIAL, NAV_INICIO)
  let r = ir(e0, 'down', 'right', 'up', 'up')
  assert.equal(r.estado.zona, 'abas')
  assert.equal(r.estado.abaIndice, ABA_INICIAL)
  r = ir(r.estado, 'right')
  assert.deepEqual(r.efeito, { tipo: 'aba', indice: ABA_INICIAL + 1 })
  assert.equal(r.estado.abaSel, ABA_INICIAL + 1)
  assert.equal(r.estado.linhaAtiva, 0)
  assert.deepEqual(r.estado.indices, [])
  r = ir(r.estado, 'down')
  assert.equal(r.estado.zona, 'cartoes')
})

test('foco: ← na 1ª aba abre a coluna; Voltar nas abas abre a coluna', () => {
  const e0: EstadoFoco = { ...estadoInicial(0, NAV_INICIO), zona: 'abas' }
  assert.equal(ir(e0, 'left').estado.zona, 'nav')
  assert.equal(ir(e0, 'back').estado.zona, 'nav')
  assert.equal(ir(e0, 'back', 'right').estado.zona, 'abas')
})

test('foco: Voltar nos cartões sobe para as abas e para a linha 0; OK abre a matéria', () => {
  const e0 = estadoInicial(ABA_INICIAL, NAV_INICIO)
  const r = ir(e0, 'down', 'down', 'back')
  assert.equal(r.estado.zona, 'abas')
  assert.equal(r.estado.linhaAtiva, 0)
  assert.deepEqual(ir(e0, 'enter').efeito, { tipo: 'abrir' })
})

test('foco: OK segurado no cartão abre o menu de contexto na 1ª ação; ↑/↓ param nas pontas', () => {
  const e0 = estadoInicial(ABA_INICIAL, NAV_INICIO)
  let r = ir(e0, 'down', 'right', 'segurar')
  assert.equal(r.estado.zona, 'contexto')
  assert.equal(r.estado.acaoIndice, 0)
  assert.equal(r.efeito, null)
  assert.equal(ir(r.estado, 'up').estado.acaoIndice, 0)
  r = ir(r.estado, 'down', 'down', 'down')
  assert.equal(r.estado.acaoIndice, ACOES_CARTAO.length - 1)
  // O cartão em foco não muda com o menu aberto.
  assert.equal(r.estado.linhaAtiva, 1)
  assert.equal(r.estado.indices[1], 1)
})

test('foco: no menu de contexto, Ler abre a matéria; as outras avisam; Voltar e ← fecham', () => {
  const aberto = ir(estadoInicial(ABA_INICIAL, NAV_INICIO), 'segurar').estado
  let r = ir(aberto, 'enter')
  assert.equal(r.estado.zona, 'cartoes')
  assert.deepEqual(r.efeito, { tipo: 'abrir' })
  r = ir(aberto, 'down', 'enter')
  assert.equal(r.estado.zona, 'cartoes')
  assert.deepEqual(r.efeito, { tipo: 'avisar', texto: avisoAcao('Salvar') })
  assert.deepEqual(ir(aberto, 'down', 'down', 'enter').efeito, {
    tipo: 'avisar',
    texto: avisoAcao('Ocultar'),
  })
  assert.equal(ir(aberto, 'back').estado.zona, 'cartoes')
  assert.equal(ir(aberto, 'left').estado.zona, 'cartoes')
  assert.equal(ir(aberto, 'right').estado.zona, 'contexto')
})

test('foco: ☰ abre a coluna de qualquer zona e fecha de volta à zona anterior', () => {
  const e0 = estadoInicial(ABA_INICIAL, NAV_INICIO)
  let r = ir(e0, 'menu')
  assert.equal(r.estado.zona, 'nav')
  assert.equal(ir(r.estado, 'menu').estado.zona, 'cartoes')
  r = ir(e0, 'up', 'menu')
  assert.equal(r.estado.zonaAnterior, 'abas')
  assert.equal(ir(r.estado, 'menu').estado.zona, 'abas')
  // Do menu de contexto, a coluna volta aos cartões (o menu fecha).
  r = ir(e0, 'segurar', 'menu')
  assert.equal(r.estado.zona, 'nav')
  assert.equal(ir(r.estado, 'menu').estado.zona, 'cartoes')
  // Em outro destino, ☰ fecha a coluna e entra na tela do destino.
  assert.equal(ir(e0, 'menu', 'up', 'menu').estado.zona, 'destino')
})

test('foco: OK segurado fora dos cartões não abre o menu de contexto', () => {
  const e0 = estadoInicial(ABA_INICIAL, NAV_INICIO)
  assert.equal(ir(e0, 'up', 'segurar').estado.zona, 'abas')
  assert.equal(ir(e0, 'left', 'segurar').estado.zona, 'nav')
})

test('foco: ↓ nas abas sem linhas não sai das abas', () => {
  const e0: EstadoFoco = { ...estadoInicial(ABA_INICIAL, NAV_INICIO), zona: 'abas' }
  const r = proximoFoco(e0, 'down', { ...ctx, tamanhos: [] })
  assert.equal(r.estado.zona, 'abas')
})

test('paraCartao: apoio com editoria só na aba Últimas', () => {
  const agora = Date.UTC(2026, 11, 7, 12, 0)
  const m = {
    titulo: 'Título',
    id: '1711481',
    imagem: 'x.webp',
    data: agora - 3 * 3600000,
    editoria: 'esportes',
  }
  const com = paraCartao(m, true, agora)
  assert.equal(com.editoria, 'ESPORTES')
  assert.equal(com.apoio, ' | há 3 h')
  const sem = paraCartao(m, false, agora)
  assert.equal(sem.editoria, '')
  assert.equal(sem.apoio, 'há 3 h')
  // Só de ultimasnoticias: sem rótulo de editoria nem separador
  assert.equal(paraCartao({ ...m, editoria: 'ultimasnoticias' }, true, agora).apoio, 'há 3 h')
})

import { escalaDoPalco, qualidadeDoBuffer } from '../src/domain/escala.ts'

test('escalaDoPalco: cabe o palco 1920×1080 em qualquer viewport', () => {
  assert.deepEqual(escalaDoPalco(1920, 1080, 1920, 1080), { fator: 1, qualidade: 1 })
  assert.deepEqual(escalaDoPalco(960, 540, 1920, 1080), { fator: 0.5, qualidade: 1 })
  assert.equal(escalaDoPalco(853, 480, 1920, 1080).fator.toFixed(3), '0.444')
  // Proporção diferente: vale o lado mais restrito.
  assert.equal(escalaDoPalco(1280, 1080, 1920, 1080).fator.toFixed(4), '0.6667')
  // 4K em dpr 1: buffer fica em 1920×1080.
  assert.deepEqual(escalaDoPalco(3840, 2160, 1920, 1080), { fator: 2, qualidade: 0.5 })
  assert.deepEqual(escalaDoPalco(0, 0, 1920, 1080), { fator: 1, qualidade: 1 })
})

test('qualidadeDoBuffer: pixels físicos até o palco; dpr ≥ 2 e ≥ 4 núcleos até 1.5', () => {
  const tv4k = { dpr: 2, nucleos: 4 }
  // TV 4K (viewport 1920×1080 CSS, dpr 2): buffer 2880×1620.
  assert.deepEqual(escalaDoPalco(1920, 1080, 1920, 1080, tv4k), { fator: 1, qualidade: 1.5 })
  assert.equal(qualidadeDoBuffer(1, { dpr: 3, nucleos: 8 }), 1.5)
  assert.equal(qualidadeDoBuffer(1, { dpr: 2, nucleos: 8 }), 1.5)
  // dpr 1.75 (< 2) ou CPU fraca, com o canvas do tamanho do palco: 1 (buffer 1920×1080).
  assert.equal(qualidadeDoBuffer(1, { dpr: 1.75, nucleos: 8 }), 1)
  assert.equal(qualidadeDoBuffer(1, { dpr: 2, nucleos: 2 }), 1)
  // TV 1080p a 320 dpi (viewport 960×540, dpr 2): buffer 1920×1080, com 2 ou 4 núcleos.
  assert.deepEqual(escalaDoPalco(960, 540, 1920, 1080, { dpr: 2, nucleos: 2 }), {
    fator: 0.5,
    qualidade: 2,
  })
  assert.deepEqual(escalaDoPalco(960, 540, 1920, 1080, tv4k), { fator: 0.5, qualidade: 2 })
  // TV 1080p a 213 dpi (viewport 1440×810, dpr 1.33): buffer 1920×1080.
  assert.equal((0.75 * qualidadeDoBuffer(0.75, { dpr: 4 / 3, nucleos: 2 })).toFixed(3), '1.000')
  // dpr 1 em janela pequena: não passa dos pixels físicos.
  assert.equal(qualidadeDoBuffer(0.5, { dpr: 1, nucleos: 8 }), 1)
  // Padrão com o canvas maior que o palco: 1/fator (buffer 1920×1080).
  assert.equal(qualidadeDoBuffer(2, { dpr: 1, nucleos: 8 }), 0.5)
  assert.equal(qualidadeDoBuffer(2), 0.5)
  // ?qualidade= vence tudo; inválido é ignorado.
  assert.equal(qualidadeDoBuffer(1, { dpr: 1, nucleos: 2, forcada: 2 }), 2)
  assert.equal(qualidadeDoBuffer(1, { dpr: 2, nucleos: 8, forcada: 1 }), 1)
  assert.equal(qualidadeDoBuffer(1, { dpr: 1, nucleos: 2, forcada: 0 }), 1)
  assert.equal(qualidadeDoBuffer(1, { dpr: 1, nucleos: 2, forcada: NaN }), 1)
  // Viewport zerada não escala, mesmo em 4K.
  assert.deepEqual(escalaDoPalco(0, 0, 1920, 1080, tv4k), { fator: 1, qualidade: 1 })
})

test('foco: OK numa aba leva ao 1º cartão, sem trocar a aba', () => {
  const e0 = estadoInicial(ABA_INICIAL, NAV_INICIO)
  const naAba = ir(e0, 'down', 'right', 'up', 'up').estado
  assert.equal(naAba.zona, 'abas')
  const r = ir(naAba, 'enter')
  assert.equal(r.estado.zona, 'cartoes')
  assert.equal(r.estado.linhaAtiva, 0)
  assert.equal(r.estado.indices[0], 0)
  assert.equal(r.estado.abaSel, naAba.abaSel)
  assert.equal(r.efeito, null)
})

test('foco: OK na aba sem linhas não faz nada', () => {
  const e0: EstadoFoco = { ...estadoInicial(ABA_INICIAL, NAV_INICIO), zona: 'abas' }
  const r = proximoFoco(e0, 'enter', { ...ctx, tamanhos: [] })
  assert.equal(r.estado.zona, 'abas')
  assert.equal(r.efeito, null)
})

test('foco: OK no Início da coluna fecha a coluna e volta ao último cartão em foco', () => {
  const e0 = estadoInicial(ABA_INICIAL, NAV_INICIO)
  // Linha 1, cartão 2; volta ao 0 da linha 1 e abre a coluna com ←.
  const r = ir(e0, 'down', 'right', 'right', 'left', 'left', 'left', 'enter')
  assert.equal(r.estado.zona, 'cartoes')
  assert.equal(r.estado.linhaAtiva, 1)
  assert.equal(r.estado.indices[1], 0)
  assert.equal(r.efeito, null)
})

test('foco: OK no Início com a coluna aberta pelo ☰ preserva linha e cartão', () => {
  const e0 = estadoInicial(ABA_INICIAL, NAV_INICIO)
  const r = ir(e0, 'down', 'down', 'right', 'menu', 'enter')
  assert.equal(r.estado.zona, 'cartoes')
  assert.equal(r.estado.linhaAtiva, 2)
  assert.equal(r.estado.indices[2], 1)
})

test('foco: OK no Início com a coluna aberta das abas vai ao último cartão', () => {
  const e0 = estadoInicial(ABA_INICIAL, NAV_INICIO)
  const r = ir(e0, 'right', 'up', 'back', 'enter')
  assert.equal(r.estado.zona, 'cartoes')
  assert.equal(r.estado.linhaAtiva, 0)
  assert.equal(r.estado.indices[0], 1)
})

test('telas: todo destino da coluna, menos o Início, tem tela com título e botão', () => {
  assert.equal(TELAS_POR_NAV[NAV_INICIO], null)
  assert.equal(TELAS.length, NAV.length - 1)
  for (const t of TELAS) {
    assert.ok(t.titulo)
    assert.ok(t.botoes.length > 0)
    for (const b of t.botoes) assert.equal(b.aviso, AVISO_EM_DESENVOLVIMENTO)
  }
})

test('destino: OK, → e ☰ na coluna entram na tela; OK no botão mostra o recado', () => {
  const e0 = estadoInicial(ABA_INICIAL, NAV_INICIO)
  for (const t of ['enter', 'right', 'menu'] as Tecla[]) {
    const r = ir(e0, 'left', 'up', t)
    assert.equal(r.estado.zona, 'destino')
    assert.equal(r.efeito, null)
  }
  const r = ir(e0, 'left', 'up', 'enter', 'enter')
  assert.equal(r.estado.zona, 'destino')
  assert.deepEqual(r.efeito, { tipo: 'avisar', texto: AVISO_EM_DESENVOLVIMENTO })
})

test('destino: ← e Voltar devolvem à coluna; ↑/↓ param nas pontas da tela', () => {
  const e0 = estadoInicial(ABA_INICIAL, NAV_INICIO)
  const dentro = ir(e0, 'left', 'up', 'enter').estado
  assert.equal(ir(dentro, 'left').estado.zona, 'nav')
  assert.equal(ir(dentro, 'back').estado.zona, 'nav')
  const um = TELAS_POR_NAV[0]!.botoes.length - 1
  assert.equal(ir(dentro, 'down', 'down', 'down').estado.focoTela[0], um)
  assert.equal(ir(dentro, 'up').estado.focoTela[0], 0)
})

test('destino: cada tela lembra o foco; o Início guarda linha, cartão e zona', () => {
  const ctx2: ContextoFoco = {
    ...ctx,
    telas: [{ botoes: [{ aviso: 'a' }, { aviso: 'b' }] }, null, { botoes: [{ aviso: 'c' }] }],
  }
  const andar = (e: EstadoFoco, ...teclas: Tecla[]) => {
    for (const t of teclas) e = proximoFoco(e, t, ctx2).estado
    return e
  }
  const e0 = estadoInicial(ABA_INICIAL, NAV_INICIO)
  // Linha 1, cartão 0 no Início; Busca no 2º botão; desce ao 3º destino e volta à Busca.
  let e = andar(e0, 'down', 'left', 'up', 'right', 'down', 'left', 'down', 'down', 'right')
  assert.equal(e.zona, 'destino')
  assert.equal(e.navIndice, 2)
  e = andar(e, 'left', 'up', 'up', 'right')
  assert.equal(e.navIndice, 0)
  assert.equal(e.focoTela[0], 1)
  assert.equal(proximoFoco(e, 'enter', ctx2).efeito?.tipo, 'avisar')
  // De volta ao Início pela coluna: → volta aos cartões, na mesma linha.
  e = andar(e, 'left', 'down', 'right')
  assert.equal(e.zona, 'cartoes')
  assert.equal(e.linhaAtiva, 1)
})

test('destino: destino sem tela ou sem botões deixa o foco na coluna', () => {
  const ctx2: ContextoFoco = { ...ctx, telas: [{ botoes: [] }, null, null] }
  const e = { ...estadoInicial(ABA_INICIAL, NAV_INICIO), zona: 'nav' as const, navIndice: 0 }
  assert.equal(proximoFoco(e, 'enter', ctx2).estado.zona, 'nav')
  assert.equal(proximoFoco({ ...e, navIndice: 2 }, 'right', ctx2).estado.zona, 'nav')
})
