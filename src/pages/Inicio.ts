import Blits from '@lightningjs/blits'

import ColunaNavegacao from '../components/navegacao/ColunaNavegacao.ts'
import MenuContexto from '../components/navegacao/MenuContexto.ts'
import Abas from '../components/abas/Abas.ts'
import Linha from '../components/conteudo/Linha.ts'
import Esqueleto from '../components/conteudo/Esqueleto.ts'
import SublinhadoTitulo from '../components/conteudo/SublinhadoTitulo.ts'
import TelaDestino from '../components/conteudo/TelaDestino.ts'
import Recado from '../components/feedback/Recado.ts'
import type {
  CartaoVisao,
  EstadoFoco,
  Linha as LinhaDados,
  Materia,
  Tecla,
} from '../domain/tipos.ts'
import {
  ABAS,
  ABA_INICIAL,
  ABA_TODAS,
  ACOES_CARTAO,
  NAV,
  NAV_INICIO,
  TELAS,
  TELAS_POR_NAV,
} from '../domain/catalogo.ts'
import { materiasPorAba, montarLinhas, paraCartao } from '../domain/materias.ts'
import { estadoInicial, proximoFoco } from '../domain/navegacao.ts'
import { carregarMaterias } from '../services/agenciaBrasil.ts'
import { registrarVoltar } from '../app/ponte.ts'
import { reduzido } from '../app/movimento.ts'
import { esqueletoHtmlAberto, tirarEsqueletoHtml } from '../app/esqueletoHtml.ts'
import { apertarOk, cancelarOk, type OpcoesOk } from '../app/okPress.ts'
import { esperarGrupo, parteNav } from '../app/revelacao.ts'
import { transicaoPress } from '../components/comum/press.ts'
import { duracao, geo } from '../theme/tokens.ts'

/** Narrador (leitura em voz alta) só com `?narrador=1`. */
const narrador = typeof location !== 'undefined' && /[?&]narrador=1/.test(location.search)

/**
 * Matérias de cada aba, calculadas uma vez ao carregar. Ficam fora do estado reativo:
 * só as linhas da aba atual passam pelo Proxy.
 */
let porAba: Record<string, Materia[]> = {}

const inicial = estadoInicial(ABA_INICIAL, NAV_INICIO)

/** Partes da moldura que se revelam juntas (app/revelacao.ts): logo, coluna e abas. */
const PARTES_MOLDURA = ['logo', 'abas'].concat(NAV.map((n) => parteNav(n.id)))

/**
 * Botão em foco na tela de cada destino (índice em NAV): a memória de foco das telas. Fora do
 * estado reativo, como o índice de cada linha; o botão da tela à vista fica em `focoAtivo`.
 */
let focoTela: number[] = inicial.focoTela

/** Timer do recado na tela (um recado novo reinicia o tempo). */
let timerRecado: ReturnType<typeof setTimeout> | 0 = 0

/**
 * Tecla segurada (docs/teclas-youtube-tv.md §4): um passo por animação. A repetição do
 * controle chega a cada 30–50 ms; as que chegam antes de `duracao.passoSegurado` desde o
 * último passo são descartadas, sem fila (soltar a tecla não anda um passo a mais).
 */
let ultimoPasso = 0
/** Quando a tecla começou a ser segurada (o primeiro keydown, sem `repeat`). */
let inicioSegurar = 0
/** Libera a moldura sem esperar quem falta (app/revelacao.ts); trocada no init. */
let liberarMoldura = () => {}

/**
 * Tela inicial (docs/spec.md §2–§6). O foco do Blits fica sempre aqui: a página trata as
 * teclas, pede o próximo estado à máquina de foco (domain/navegacao.ts) e aplica o
 * resultado no estado reativo. Os componentes filhos só desenham, a partir de props.
 *
 * A moldura de foco é uma só, fixa onde fica o cartão em foco (y = 150 + 157) e atrás
 * das linhas: a foto cobre o miolo e sobram a borda de 6 px e o respiro. O anel de 6 px é
 * redesenhado por cima das linhas (quatro barras), para a foto em movimento não passar sobre ele.
 * Moldura, anel e sublinhado ficam em dois grupos (atrás e na frente das linhas) com o tamanho
 * do cartão, que escalam junto com ele no press do OK (`transicaoCartao`).
 */
export default Blits.Component('Inicio', {
  components: {
    ColunaNavegacao,
    MenuContexto,
    Abas,
    Linha,
    Esqueleto,
    SublinhadoTitulo,
    TelaDestino,
    Recado,
  },
  template: `
    <Element w="1920" h="1080">
      <Element
        :x.transition="{value: $palcoX, duration: $durColuna}"
        :alpha.transition="{value: $alphaPalco, duration: $durPiscaPalco}"
      >
        <Abas
          x="-216"
          :show="$noInicio"
          :selecionada="$abaSel"
          :zona="$zona === 'abas'"
          :aberta="$aberta"
          :duracao="$durNav"
          :duracaoColuna="$durColuna"
          :pressionado="$okApertado && $zona === 'abas'"
          :liberada="$telaLiberada"
        />
        <Element w="1704" h="1080" clipping="true">
          <Element
            :show="$cartaoEmFoco"
            y="$$theme.get('geo.focoY')"
            w="$$theme.get('moldura.w')"
            h="$$theme.get('moldura.h')"
            :scale.transition="$transicaoCartao"
          >
            <Element
              y="$$theme.get('moldura.y')"
              w="$$theme.get('moldura.w')"
              h="$$theme.get('moldura.alturaQuadro')"
              color="$$theme.get('cor.foco')"
            >
              <Element
                x="$$theme.get('moldura.borda')"
                y="$$theme.get('moldura.borda')"
                w="$$theme.get('moldura.miolo.w')"
                h="$$theme.get('moldura.miolo.h')"
                color="$$theme.get('cor.fundo')"
              />
            </Element>
          </Element>
          <Element
            :y.transition="{value: 150 - $linhaAtiva * 629, duration: $durLinhas, easing: $curva}"
            :alpha.transition="{value: $alphaTrilhos, duration: $durPiscaLinhas}"
          >
            <Linha
              :for="(linha, index) in $linhas"
              :range="{from: $linhaDe, to: $linhaAtiva + 3}"
              key="$linha.id"
              :y="$index * 629"
              :alpha="$index < $linhaAtiva ? 0 : 1"
              :itens="$linha.itens"
              :indice="$index === $linhaAtiva ? $indiceAtivo : $linha.indice"
              :ativa="$zona === 'cartoes' && $index === $linhaAtiva"
              :duracao="$durNav"
              :curva="$curva"
              :enxuta="$segurando"
              :pressionado="$okApertado && $zona === 'cartoes' && $index === $linhaAtiva"
            />
          </Element>
          <Element
            :show="$cartaoEmFoco"
            y="$$theme.get('geo.focoY')"
            w="$$theme.get('moldura.w')"
            h="$$theme.get('moldura.h')"
            :scale.transition="$transicaoCartao"
          >
            <Element
              y="$$theme.get('moldura.y')"
              w="$$theme.get('moldura.w')"
              h="$$theme.get('moldura.borda')"
              color="$$theme.get('cor.foco')"
            />
            <Element
              y="$$theme.get('moldura.baseY')"
              w="$$theme.get('moldura.w')"
              h="$$theme.get('moldura.borda')"
              color="$$theme.get('cor.foco')"
            />
            <Element
              y="$$theme.get('moldura.lateralY')"
              w="$$theme.get('moldura.borda')"
              h="$$theme.get('moldura.lateralH')"
              color="$$theme.get('cor.foco')"
            />
            <Element
              x="$$theme.get('moldura.direitaX')"
              y="$$theme.get('moldura.lateralY')"
              w="$$theme.get('moldura.borda')"
              h="$$theme.get('moldura.lateralH')"
              color="$$theme.get('cor.foco')"
            />
            <SublinhadoTitulo :titulo="$tituloAtivo" :ativo="$cartaoEmFoco" :pisca="$piscaTitulo" />
          </Element>
          <Esqueleto :show="$noInicio && $estado === 'esqueleto'" y="150" />
          <Text
            :show="$noInicio && $estado === 'erro'"
            :content="$textoErro"
            font="$$theme.get('fonte.media')"
            size="36"
            maxwidth="1560"
            x="12"
            y="150"
            color="$$theme.get('cor.suave')"
          />
          <TelaDestino
            :for="tela in $telas"
            key="$tela.id"
            :show="$tela.nav === $navIndice"
            titulo="$tela.titulo"
            botoes="$tela.botoes"
            :foco="$tela.nav === $navIndice ? $focoAtivo : 0"
            :ativa="$zona === 'destino' && $tela.nav === $navIndice"
            :pressionado="$okApertado && $zona === 'destino'"
          />
        </Element>
      </Element>
      <Element
        y="108"
        w="1920"
        h="2"
        color="$$theme.get('cor.regua')"
        :alpha="$noInicio ? 1 : 0"
        :x.transition="{value: $aberta ? 480 : 0, duration: $durColuna}"
      />
      <ColunaNavegacao
        :ativo="$navIndice"
        :aberta="$aberta"
        :pressionado="$okApertado && $zona === 'nav'"
        :duracao="$durColuna"
        :liberada="$telaLiberada"
      />
      <MenuContexto
        :aberto="$zona === 'contexto'"
        :ativo="$acaoIndice"
        :titulo="$tituloAtivo"
        :pressionado="$okApertado && $zona === 'contexto'"
        :duracao="$durColuna"
      />
      <Recado :texto="$recado" :visivel="$recadoVisivel" :duracao="$durRecado" />
    </Element>
  `,
  state() {
    return {
      /**
       * carregando | esqueleto | pronto | erro. Começa em `esqueleto` se o do HTML já estava
       * na tela: a troca continua com os cartões no lugar, sem sumir pelos 300 ms de atraso.
       */
      estado: esqueletoHtmlAberto ? 'esqueleto' : 'carregando',
      motivo: '',
      /** logo, coluna e abas já trocaram o esqueleto pelo conteúdo, juntas (app/revelacao.ts) */
      molduraLiberada: false,
      // Estado do foco (mesmos campos de EstadoFoco; os índices ficam em cada linha).
      zona: inicial.zona,
      zonaAnterior: inicial.zonaAnterior,
      navIndice: inicial.navIndice,
      abaIndice: inicial.abaIndice,
      abaSel: inicial.abaSel,
      linhaAtiva: inicial.linhaAtiva,
      acaoIndice: inicial.acaoIndice,
      /**
       * Cartão em foco da linha ativa. Fica no topo do estado porque o for-loop não reage
       * a mutações dentro dos itens (linhas[i].indice): as outras linhas guardam o índice
       * no próprio objeto, lido quando a linha ativa muda.
       */
      indiceAtivo: 0,
      linhas: [] as LinhaDados[],
      /** telas dos destinos da coluna (catálogo fixo), montadas uma vez */
      telas: TELAS,
      /** botão em foco na tela do destino à vista (o for-loop não reage a `focoTela`) */
      focoAtivo: 0,
      /** tecla segurada (repetição automática): um passo por animação, sem piscadas */
      segurando: false,
      /** segurando há mais de 2 s: deslize em velocidade constante (curva linear) */
      continuo: false,
      alphaLinhas: 1,
      durPiscaLinhas: 0,
      /** tempo apagado do sublinhado ao trocar de título: só ao mudar de linha (cima/baixo) */
      piscaTitulo: 0,
      alphaPalco: 1,
      durPiscaPalco: 0,
      recado: '',
      recadoVisivel: false,
      /** OK apertado (entre o keydown e o keyup, sem as repetições): o item em foco encolhe */
      okApertado: false,
    }
  },
  computed: {
    /** há um cartão em foco à vista (mesma condição da moldura de foco) */
    /**
     * Revelação única da tela: coluna e abas saem do esqueleto junto com os cartões, quando
     * os dados chegam (ou dá erro, para a coluna levar a outro destino). A foto não entra.
     */
    telaLiberada() {
      return this.molduraLiberada && (this.estado === 'pronto' || this.estado === 'erro')
    },
    cartaoEmFoco() {
      const naTela = this.noInicio && this.zona === 'cartoes'
      return naTela && this.estado === 'pronto'
    },
    tituloAtivo() {
      const linha = this.linhas[this.linhaAtiva]
      const item = linha && linha.itens[this.indiceAtivo]
      return item ? item.titulo : ''
    },
    /**
     * Opacidade dos trilhos: a piscada da troca de aba e 0 fora do Início. Não usar `:show`
     * junto com `:alpha.transition` no mesmo elemento: ao voltar a true, o `show` do Blits
     * copia o valor cru do alpha (o objeto da transição, não um número) e os trilhos
     * somem ao voltar ao Início pela coluna.
     */
    alphaTrilhos() {
      return this.noInicio ? this.alphaLinhas : 0
    },
    /** Escala do cartão em foco com o OK apertado: moldura, anel e sublinhado junto com o cartão. */
    transicaoCartao() {
      return transicaoPress(this.okApertado && this.zona === 'cartoes')
    },
    aberta() {
      return this.zona === 'nav'
    },
    noInicio() {
      return this.navIndice === NAV_INICIO
    },
    palcoX() {
      return geo.focoX + (this.aberta ? geo.empurraPalco : 0)
    },
    /** deslize horizontal (cartões, abas); segurando, dura o passo: movimento contínuo */
    durNav() {
      if (reduzido) return 0
      return this.segurando ? duracao.passoSegurado.h : duracao.nav
    },
    /** deslize vertical (linhas) */
    durLinhas() {
      if (reduzido) return 0
      return this.segurando ? duracao.passoSegurado.v : duracao.nav
    },
    curva() {
      return this.continuo ? 'linear' : 'ease-out'
    },
    durColuna() {
      return reduzido ? 0 : duracao.coluna
    },
    durRecado() {
      return reduzido ? 0 : duracao.recado
    },
    linhaDe() {
      return Math.max(0, this.linhaAtiva - 1)
    },
    textoErro() {
      return 'Não foi possível carregar a Agência Brasil (' + this.motivo + ').'
    },
  },
  hooks: {
    init() {
      // No init, antes das partes existirem: nenhum aviso de "pronta" se perde.
      liberarMoldura = esperarGrupo(this, PARTES_MOLDURA, () => {
        this.molduraLiberada = true
      })
    },
    ready() {
      // Acesso ao estado pelos testes no navegador: no dev, ou no build com ?teste=1.
      if (import.meta.env.DEV || /[?&]teste=1/.test(location.search)) window.__inicio = this
      tirarEsqueletoHtml()
      // Esqueleto só se a rede demorar mais que 300 ms (evita piscar).
      this.$setTimeout(() => {
        if (this.estado === 'carregando') this.estado = 'esqueleto'
      }, duracao.atrasoEsqueleto)

      carregarMaterias()
        .then((todas) => {
          porAba = materiasPorAba(todas)
          this.linhas = this.linhasDaAba(this.abaSel)
          this.estado = 'pronto'
          this.anunciarFoco()
        })
        .catch((e: unknown) => {
          this.motivo = e instanceof Error ? e.message : String(e)
          this.estado = 'erro'
          this.falar(this.textoErro)
        })
        // Prazo da moldura contado da chegada dos dados (ou do erro): a tela espera fonte e
        // ícones, mas uma parte que nunca fica pronta não segura a tela.
        .then(() => this.$setTimeout(liberarMoldura, duracao.prazoMoldura))
    },
  },
  methods: {
    linhasDaAba(aba: number): LinhaDados[] {
      const id = ABAS[aba].id
      // Texto dos cartões calculado aqui, uma vez por aba (o tempo relativo é atualizado a
      // cada troca de aba), e não a cada cartão montado.
      const comEditoria = id === ABA_TODAS
      const agora = Date.now()
      const materias = porAba[id] || []
      const cartoes: CartaoVisao[] = []
      for (let i = 0; i < materias.length; i++) {
        cartoes.push(paraCartao(materias[i], comEditoria, agora))
      }
      return montarLinhas(cartoes, id)
    },

    /**
     * Aplica uma tecla: pede o próximo estado à máquina de foco e copia o resultado.
     */
    tecla(tecla: Tecla, e?: KeyboardEvent) {
      // Outra tecla com o OK apertado muda o foco: o aperto é descartado, sem ação no keyup.
      if (tecla !== 'enter' && tecla !== 'segurar') cancelarOk(this)
      const repetindo = !!(e && e.repeat === true)
      const agora = Date.now()
      if (!repetindo) inicioSegurar = agora
      // Repetição antes do atraso do Android (teclado do PC): ainda não conta como segurar.
      if (repetindo && agora - inicioSegurar < duracao.atrasoRepeticao) return undefined
      const segurando = repetindo
      if (segurando !== this.segurando) this.segurando = segurando
      const soltar = () => {
        if (this.segurando) this.segurando = false
        if (this.continuo) this.continuo = false
      }
      // Teclas ignoradas enquanto não houver matérias.
      if (this.estado !== 'pronto') return soltar
      if (segurando) {
        // Um passo por animação: o próximo só depois que o deslize anterior terminou.
        const vertical = tecla === 'up' || tecla === 'down'
        const passo = vertical ? duracao.passoSegurado.v : duracao.passoSegurado.h
        if (agora - ultimoPasso < passo) return soltar
        if (!this.continuo && agora - inicioSegurar >= duracao.continuo) this.continuo = true
      } else if (this.continuo) {
        this.continuo = false
      }
      ultimoPasso = agora

      const linhas = this.linhas
      const indices: number[] = []
      const tamanhos: number[] = []
      for (let i = 0; i < linhas.length; i++) {
        indices.push(linhas[i].indice)
        tamanhos.push(linhas[i].itens.length)
      }
      const atual: EstadoFoco = {
        zona: this.zona,
        zonaAnterior: this.zonaAnterior,
        navIndice: this.navIndice,
        focoTela,
        abaIndice: this.abaIndice,
        abaSel: this.abaSel,
        linhaAtiva: this.linhaAtiva,
        indices,
        acaoIndice: this.acaoIndice,
      }
      const { estado: s, efeito } = proximoFoco(atual, tecla, {
        tamanhos,
        numAbas: ABAS.length,
        nav: NAV,
        navInicio: NAV_INICIO,
        telas: TELAS_POR_NAV,
        acoes: ACOES_CARTAO,
      })

      // Definido antes de aplicar o estado: o sublinhado lê `pisca` quando o título muda.
      const mudouLinha = s.linhaAtiva !== this.linhaAtiva
      this.piscaTitulo = mudouLinha && !segurando && !reduzido ? duracao.pisca : 0

      if (efeito && efeito.tipo === 'aba') {
        this.trocarAba(s.abaSel)
      } else {
        // Cada linha lembra o seu cartão (guardado no objeto, sem efeito reativo).
        for (let i = 0; i < s.indices.length; i++) {
          if (linhas[i] && s.indices[i] !== undefined) linhas[i].indice = s.indices[i]
        }
      }

      const trocouDestino = s.navIndice !== this.navIndice
      const contextoAntes = this.zona === 'contexto'
      // Só atribui o que mudou: cada atribuição dispara efeitos no template.
      if (s.zona !== this.zona) this.zona = s.zona
      if (s.acaoIndice !== this.acaoIndice) this.acaoIndice = s.acaoIndice
      // No app Android, o Voltar chega pela ponte: com o menu aberto, ele fecha o menu (sem
      // isso o app fecharia). Antes de abrir a matéria, que registra o próprio Voltar.
      const contextoAgora = s.zona === 'contexto'
      if (contextoAgora !== contextoAntes) {
        registrarVoltar(contextoAgora ? () => this.tecla('back') : null)
      }
      if (s.zonaAnterior !== this.zonaAnterior) this.zonaAnterior = s.zonaAnterior
      if (s.navIndice !== this.navIndice) this.navIndice = s.navIndice
      focoTela = s.focoTela
      const focoAtivo = focoTela[this.navIndice] || 0
      if (focoAtivo !== this.focoAtivo) this.focoAtivo = focoAtivo
      if (s.abaIndice !== this.abaIndice) this.abaIndice = s.abaIndice
      if (s.linhaAtiva !== this.linhaAtiva) this.linhaAtiva = s.linhaAtiva
      const indiceAtivo = this.linhas[this.linhaAtiva] ? this.linhas[this.linhaAtiva].indice : 0
      if (indiceAtivo !== this.indiceAtivo) this.indiceAtivo = indiceAtivo

      if (trocouDestino) this.piscarPalco()
      if (efeito && efeito.tipo === 'avisar') this.avisar(efeito.texto)
      else if (efeito && efeito.tipo === 'abrir') {
        // OK segurado não abre a matéria de novo a cada repetição.
        if (!segurando) this.abrirMateria()
      } else this.anunciarFoco()

      return soltar
    },

    /** Abre a matéria do cartão em foco (rota `#/materia/:id`); o Início fica vivo por baixo. */
    abrirMateria() {
      const linha = this.linhas[this.linhaAtiva]
      const cartao = linha && linha.itens[this.indiceAtivo]
      if (cartao && cartao.id) this.$router.to('/materia/' + cartao.id)
    },

    trocarAba(aba: number) {
      this.abaSel = aba
      this.linhaAtiva = 0
      this.indiceAtivo = 0
      this.linhas = this.linhasDaAba(aba)
      this.piscar('alphaLinhas', 'durPiscaLinhas')
    },

    piscarPalco() {
      this.piscar('alphaPalco', 'durPiscaPalco')
    },

    /**
     * Piscada (opacidade 0 → 1 em 280 ms). Não roda com a tecla segurada nem com
     * movimento reduzido. O alpha vai a 0 na hora (duração 0 = atribuição direta) e a
     * transição para 1 começa no próximo ciclo.
     */
    piscar(alpha: 'alphaLinhas' | 'alphaPalco', dur: 'durPiscaLinhas' | 'durPiscaPalco') {
      if (this.segurando || reduzido) return
      // O Blits não tipa o acesso a campos do estado por chave dinâmica: o cast só
      // libera a escrita, o objeto continua sendo o mesmo (reativo).
      const campos = this as unknown as Record<typeof alpha | typeof dur, number>
      campos[dur] = 0
      campos[alpha] = 0
      this.$setTimeout(() => {
        campos[dur] = duracao.coluna
        campos[alpha] = 1
      }, 16)
    },

    avisar(texto: string) {
      this.recado = texto
      this.recadoVisivel = true
      this.falar(texto)
      // Um recado novo reinicia o tempo na tela.
      if (timerRecado) this.$clearTimeout(timerRecado)
      timerRecado = this.$setTimeout(() => {
        this.recadoVisivel = false
      }, duracao.recadoVisivel)
    },

    /** Lê o item em foco (só com o narrador ligado). */
    anunciarFoco() {
      if (!narrador) return
      if (this.zona === 'nav') this.falar(NAV[this.navIndice].rotulo)
      else if (this.zona === 'abas') this.falar(ABAS[this.abaSel].rotulo)
      else if (this.zona === 'contexto') this.falar(ACOES_CARTAO[this.acaoIndice].rotulo)
      else if (this.zona === 'destino') {
        const tela = TELAS_POR_NAV[this.navIndice]
        const botao = tela && tela.botoes[this.focoAtivo]
        if (botao) this.falar(botao.rotulo)
      } else {
        const linha = this.linhas[this.linhaAtiva]
        if (linha) this.falar(linha.itens[linha.indice].titulo)
      }
    },

    falar(texto: string) {
      if (narrador) this.$announcer.polite(texto)
    },

    /**
     * OK (docs/teclas-youtube-tv.md §3), pelo núcleo de app/okPress.ts: em qualquer zona a ação
     * vale no keyup; no cartão, segurado por `duracao.segurarOk`, abre o menu de contexto e o
     * keyup não faz nada.
     */
    opcoesOk(): OpcoesOk {
      return {
        pronto: () => this.estado === 'pronto',
        agir: () => this.tecla('enter'),
        longo: {
          ms: duracao.segurarOk,
          quando: () => this.zona === 'cartoes',
          agir: () => this.tecla('segurar'),
        },
      }
    },
  },
  input: {
    left(e) {
      return this.tecla('left', e)
    },
    right(e) {
      return this.tecla('right', e)
    },
    up(e) {
      return this.tecla('up', e)
    },
    down(e) {
      return this.tecla('down', e)
    },
    enter(e) {
      return apertarOk(this, this.opcoesOk(), e)
    },
    back(e) {
      return this.tecla('back', e)
    },
    /** botão ☰ do controle (src/app/teclas.ts): abre ou fecha a coluna de navegação */
    menu(e) {
      if (e && e.repeat === true) return
      return this.tecla('menu', e)
    },
  },
})
