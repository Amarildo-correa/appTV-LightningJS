import Blits from '@lightningjs/blits'

import EsqueletoMateria from '../components/conteudo/EsqueletoMateria.ts'
import ItemNavegacao from '../components/navegacao/ItemNavegacao.ts'
import { apertarOk } from '../app/okPress.ts'
import { avisarPronta, esperarGrupo, parteNav } from '../app/revelacao.ts'
import { tirarEsqueletoHtml } from '../app/esqueletoHtml.ts'
import { avisarMateriaAberta, registrarVoltar } from '../app/ponte.ts'
import { buscarMateria } from '../services/agenciaBrasil.ts'
import { cor, fonte } from '../theme/tokens.ts'

/** Narrador (leitura em voz alta) só com `?narrador=1`. */
const narrador = typeof location !== 'undefined' && /[?&]narrador=1/.test(location.search)

/** Partes que se revelam juntas (app/revelacao.ts): o botão Voltar e o texto (título ou aviso). */
const PARTES = [parteNav('voltar'), 'texto']

/**
 * Matéria (rota `#/materia/:id`, `id` = número do guid). Por ora mostra só o título e o
 * botão Voltar, que fica sempre com o foco.
 *
 * Voltar (tecla, ou OK no botão: o botão encolhe ao apertar e volta ao soltar): com histórico, o router volta à tela inicial, mantida
 * viva (`keepAlive`) com o foco no mesmo cartão; aberta direto pelo link, sem histórico,
 * vai para a tela inicial. Se a matéria não estiver mais nos feeds, avisa no lugar do título.
 *
 * Revelação única, como no Início: o esqueleto fica até os dados chegarem e o botão e o texto
 * estarem prontos (fonte e ícone), sem prazo (app/revelacao.ts).
 * O "A" invisível pede a fonte do título (negrito) já na abertura: o renderer só baixa uma
 * fonte quando um texto a usa, e o título só a usa quando os dados chegam.
 */
export default Blits.Component('Materia', {
  components: {
    EsqueletoMateria,
    ItemNavegacao,
  },
  template: `
    <Element w="1920" h="1080">
      <EsqueletoMateria :show="!$telaLiberada" />
      <Text content="A" font="$$theme.get('fonte.negrito')" size="56" alpha="0.001" />
      <ItemNavegacao
        x="196"
        y="46"
        :item="$botao"
        :focado="true"
        :aberta="true"
        :pressionado="$okApertado"
        :duracao="0"
        :liberada="$telaLiberada"
      />
      <Text
        :content="$texto"
        :font="$familia"
        :size="$tamanho"
        :lineheight="$altura"
        maxwidth="1488"
        maxlines="6"
        x="216"
        y="150"
        :color="$corTexto"
        :alpha="$telaLiberada ? 1 : 0.001"
        @loaded="$textoMedido"
      />
    </Element>
  `,
  props: {
    id: '',
  },
  state() {
    return {
      /** Botão Voltar: o mesmo item da coluna de navegação (ícone + rótulo + traço). */
      botao: { id: 'voltar', rotulo: 'Voltar', icone: 'voltar', solido: false },
      /** carregando | pronto | ausente | erro */
      estado: 'carregando',
      titulo: '',
      motivo: '',
      /** OK apertado (keydown até keyup): o botão Voltar encolhe (app/okPress.ts) */
      okApertado: false,
      /** botão e texto prontos (app/revelacao.ts) */
      partesProntas: false,
    }
  },
  computed: {
    /** esqueleto sai e o conteúdo aparece, tudo junto */
    telaLiberada() {
      return this.partesProntas && this.estado !== 'carregando'
    },
    texto() {
      if (this.estado === 'pronto') return this.titulo
      if (this.estado === 'ausente') return 'Esta matéria não está mais na lista da Agência Brasil.'
      if (this.estado === 'erro')
        return 'Não foi possível carregar a Agência Brasil (' + this.motivo + ').'
      // Carregando: o esqueleto (EsqueletoMateria) no lugar do texto.
      return ''
    },
    // Título: negrito 56/70. Avisos: no tamanho do aviso de erro da tela inicial.
    familia() {
      return this.estado === 'pronto' ? fonte.negrito : fonte.media
    },
    tamanho() {
      return this.estado === 'pronto' ? 56 : 36
    },
    altura() {
      return this.estado === 'pronto' ? 70 : 48
    },
    corTexto() {
      return this.estado === 'pronto' ? cor.tinta : cor.suave
    },
  },
  hooks: {
    init() {
      // No init, antes das partes existirem: nenhum aviso de "pronta" se perde.
      esperarGrupo(this, PARTES, () => {
        this.partesProntas = true
      })
    },
    ready() {
      // Acesso ao estado pelos testes no navegador: no dev, ou no build com ?teste=1.
      if (import.meta.env.DEV || /[?&]teste=1/.test(location.search)) window.__materia = this
      tirarEsqueletoHtml()
      registrarVoltar(() => this.voltar())
      buscarMateria(this.id)
        .then((m) => {
          if (!m) {
            this.estado = 'ausente'
            this.falar(this.texto)
            return
          }
          this.titulo = m.titulo
          this.estado = 'pronto'
          this.falar(m.titulo)
          avisarMateriaAberta(m)
        })
        .catch((e: unknown) => {
          this.motivo = e instanceof Error ? e.message : String(e)
          this.estado = 'erro'
          this.falar(this.texto)
        })
    },
    destroy() {
      registrarVoltar(null)
    },
  },
  methods: {
    textoMedido(dimensoes: { w: number }) {
      // O texto vazio do carregamento não conta: só o título ou o aviso, já com a fonte.
      if (dimensoes.w > 0 && this.estado !== 'carregando') avisarPronta(this, 'texto')
    },
    voltar() {
      // Voltar repetido durante a troca de tela (ex.: vindo do Android) não volta duas vezes.
      if (this.$router.state.navigating) return
      if (this.$router.history.length > 0) this.$router.back()
      else this.$router.to('/')
    },
    falar(texto: string) {
      if (narrador) this.$announcer.polite(texto)
    },
  },
  input: {
    enter(e) {
      return apertarOk(this, { agir: () => this.voltar() }, e)
    },
    back() {
      this.voltar()
    },
  },
})
