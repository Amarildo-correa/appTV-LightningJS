import Blits from '@lightningjs/blits'

import ColunaNavegacao from '../components/navegacao/ColunaNavegacao.js'
import Abas from '../components/abas/Abas.js'
import Linha from '../components/conteudo/Linha.js'
import Esqueleto from '../components/conteudo/Esqueleto.js'
import Destino from '../components/conteudo/Destino.js'
import Recado from '../components/feedback/Recado.js'
import { ABAS, ABA_INICIAL, ABA_TODAS, NAV, NAV_INICIO } from '../domain/catalogo.js'
import { materiasPorAba, montarLinhas } from '../domain/materias.js'
import { estadoInicial, proximoFoco } from '../domain/navegacao.js'
import { carregarMaterias } from '../services/agenciaBrasil.js'
import { duracao, geo } from '../theme/tokens.js'

/**
 * `prefers-reduced-motion`: desliga as transições e as piscadas. O Chrome 52 não conhece
 * essa media query (devolve false), por isso a leitura é protegida.
 */
const reduzido = (() => {
  try {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  } catch {
    return false
  }
})()

/** Narrador (leitura em voz alta) só com `?narrador=1`. */
const narrador = typeof location !== 'undefined' && /[?&]narrador=1/.test(location.search)

/**
 * Matérias de cada aba, calculadas uma vez ao carregar. Ficam fora do estado reativo:
 * só as linhas da aba atual passam pelo Proxy.
 * @type {Record<string, import('../domain/materias.js').Materia[]>}
 */
let porAba = {}

const inicial = estadoInicial(ABA_INICIAL, NAV_INICIO)

/** Timer do recado na tela (um recado novo reinicia o tempo). */
let timerRecado = 0

/**
 * Tela inicial (docs/spec.md §2–§6). O foco do Blits fica sempre aqui: a página trata as
 * teclas, pede o próximo estado à máquina de foco (domain/navegacao.js) e aplica o
 * resultado no estado reativo. Os componentes filhos só desenham, a partir de props.
 */
export default Blits.Component('Inicio', {
  components: {
    ColunaNavegacao,
    Abas,
    Linha,
    Esqueleto,
    Destino,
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
        />
        <Element w="1704" h="1080" clipping="true">
          <Element
            :show="$noInicio"
            :y.transition="{value: 150 - $linhaAtiva * 629, duration: $durNav, easing: 'ease-out'}"
            :alpha.transition="{value: $alphaLinhas, duration: $durPiscaLinhas}"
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
              :comEditoria="$comEditoria"
              :duracao="$durNav"
            />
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
          <Destino :show="!$noInicio" :rotulo="$rotuloDestino" />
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
      <ColunaNavegacao :ativo="$navIndice" :aberta="$aberta" :duracao="$durColuna" />
      <Recado :texto="$recado" :visivel="$recadoVisivel" :duracao="$durRecado" />
    </Element>
  `,
  state() {
    return {
      /** carregando | esqueleto | pronto | erro */
      estado: 'carregando',
      motivo: '',
      // Estado do foco (mesmos campos de EstadoFoco; os índices ficam em cada linha).
      zona: inicial.zona,
      zonaAnterior: inicial.zonaAnterior,
      navIndice: inicial.navIndice,
      abaIndice: inicial.abaIndice,
      abaSel: inicial.abaSel,
      linhaAtiva: inicial.linhaAtiva,
      /**
       * Cartão em foco da linha ativa. Fica no topo do estado porque o for-loop não reage
       * a mutações dentro dos itens (linhas[i].indice): as outras linhas guardam o índice
       * no próprio objeto, lido quando a linha ativa muda.
       */
      indiceAtivo: 0,
      /** @type {import('../domain/materias.js').Linha[]} */
      linhas: [],
      /** tecla segurada (repetição automática): trilhos pulam na hora, sem piscadas */
      segurando: false,
      alphaLinhas: 1,
      durPiscaLinhas: 0,
      alphaPalco: 1,
      durPiscaPalco: 0,
      recado: '',
      recadoVisivel: false,
    }
  },
  computed: {
    aberta() {
      return this.zona === 'nav'
    },
    noInicio() {
      return this.navIndice === NAV_INICIO
    },
    palcoX() {
      return geo.focoX + (this.aberta ? geo.empurraPalco : 0)
    },
    durNav() {
      return this.segurando || reduzido ? 0 : duracao.nav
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
    comEditoria() {
      return ABAS[this.abaSel].id === ABA_TODAS
    },
    rotuloDestino() {
      return NAV[this.navIndice].rotulo
    },
    textoErro() {
      return 'Não foi possível carregar a Agência Brasil (' + this.motivo + ').'
    },
  },
  hooks: {
    ready() {
      // Só no dev: acesso ao estado pelo console e pelos testes no navegador.
      if (import.meta.env.DEV) window.__inicio = this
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
        .catch((e) => {
          this.motivo = e && e.message ? e.message : String(e)
          this.estado = 'erro'
          this.falar(this.textoErro)
        })
    },
  },
  methods: {
    /**
     * @param {number} aba
     * @returns {import('../domain/materias.js').Linha[]}
     */
    linhasDaAba(aba) {
      const id = ABAS[aba].id
      return montarLinhas(porAba[id] || [], id)
    },

    /**
     * Aplica uma tecla: pede o próximo estado à máquina de foco e copia o resultado.
     * @param {import('../domain/navegacao.js').Tecla} tecla
     * @param {KeyboardEvent} [e]
     */
    tecla(tecla, e) {
      const segurando = !!(e && e.repeat === true)
      if (segurando !== this.segurando) this.segurando = segurando
      const soltar = () => {
        if (this.segurando) this.segurando = false
      }
      // Teclas ignoradas enquanto não houver matérias.
      if (this.estado !== 'pronto') return soltar

      const linhas = this.linhas
      const indices = []
      const tamanhos = []
      for (let i = 0; i < linhas.length; i++) {
        indices.push(linhas[i].indice)
        tamanhos.push(linhas[i].itens.length)
      }
      const atual = {
        zona: this.zona,
        zonaAnterior: this.zonaAnterior,
        navIndice: this.navIndice,
        abaIndice: this.abaIndice,
        abaSel: this.abaSel,
        linhaAtiva: this.linhaAtiva,
        indices,
      }
      const { estado: s, efeito } = proximoFoco(atual, tecla, {
        tamanhos,
        numAbas: ABAS.length,
        nav: NAV,
        navInicio: NAV_INICIO,
      })

      if (efeito && efeito.tipo === 'aba') {
        this.trocarAba(s.abaSel)
      } else {
        // Cada linha lembra o seu cartão (guardado no objeto, sem efeito reativo).
        for (let i = 0; i < s.indices.length; i++) {
          if (linhas[i] && s.indices[i] !== undefined) linhas[i].indice = s.indices[i]
        }
      }

      const trocouDestino = s.navIndice !== this.navIndice
      // Só atribui o que mudou: cada atribuição dispara efeitos no template.
      if (s.zona !== this.zona) this.zona = s.zona
      if (s.zonaAnterior !== this.zonaAnterior) this.zonaAnterior = s.zonaAnterior
      if (s.navIndice !== this.navIndice) this.navIndice = s.navIndice
      if (s.abaIndice !== this.abaIndice) this.abaIndice = s.abaIndice
      if (s.linhaAtiva !== this.linhaAtiva) this.linhaAtiva = s.linhaAtiva
      const indiceAtivo = this.linhas[this.linhaAtiva] ? this.linhas[this.linhaAtiva].indice : 0
      if (indiceAtivo !== this.indiceAtivo) this.indiceAtivo = indiceAtivo

      if (trocouDestino) this.piscarPalco()
      if (efeito && efeito.tipo === 'avisar') this.avisar(efeito.texto)
      else this.anunciarFoco()

      return soltar
    },

    /** @param {number} aba */
    trocarAba(aba) {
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
     * @param {'alphaLinhas'|'alphaPalco'} alpha
     * @param {'durPiscaLinhas'|'durPiscaPalco'} dur
     */
    piscar(alpha, dur) {
      if (this.segurando || reduzido) return
      this[dur] = 0
      this[alpha] = 0
      this.$setTimeout(() => {
        this[dur] = duracao.coluna
        this[alpha] = 1
      }, 16)
    },

    /** @param {string} texto */
    avisar(texto) {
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
      else {
        const linha = this.linhas[this.linhaAtiva]
        if (linha) this.falar(linha.itens[linha.indice].titulo)
      }
    },

    /** @param {string} texto */
    falar(texto) {
      if (narrador) this.$announcer.polite(texto)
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
      return this.tecla('enter', e)
    },
    back(e) {
      return this.tecla('back', e)
    },
  },
})
