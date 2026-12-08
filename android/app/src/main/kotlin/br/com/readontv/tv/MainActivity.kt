package br.com.readontv.tv

import android.annotation.SuppressLint
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.view.Gravity
import android.view.KeyEvent
import android.view.View
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.graphics.drawable.Animatable
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.TextView
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature
import java.util.concurrent.Executors

/**
 * O Read on TV vem do servidor (`BuildConfig.URL_APP`, o GitHub Pages): mudar a UI não exige
 * nova versão na loja. Dentro do APK só há a tela de carregamento nativa (logo + três pontos),
 * mostrada por cima enquanto o app do servidor carrega por baixo, e sem rede.
 *
 * No build de debug, uma URL passada pelo intent (`am start -d <url>`) substitui a do servidor.
 *
 * Deep link `readontv://materia/<id>` (Watch Next, ver [WatchNext]): abre o app na rota
 * `#/materia/<id>`; com o app já aberto (singleTask), troca só a rota, sem recarregar.
 * Voltar e o botão ☰ são repassados à página pela ponte (o WebView não entrega essas teclas
 * a ela). Voltar: se a página não o tratar, como na tela inicial, o app fecha (TV-DB).
 */
class MainActivity : ComponentActivity() {
  private val principal = Handler(Looper.getMainLooper())
  /** Gravações no Watch Next, fora da thread principal. */
  private val disco = Executors.newSingleThreadExecutor()
  private var app: WebView? = null
  private var carregando: View? = null
  private var pontos: ImageView? = null
  private var url = ""
  private var abertoEm = 0L
  private var falhou = false
  private var revelado = false

  @SuppressLint("SetJavaScriptEnabled")
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    esconderBarras()
    abertoEm = SystemClock.uptimeMillis()

    // TV-DB: Voltar leva à tela inicial da TV, salvo se a página o tratar (ex.: na matéria).
    onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
      override fun handleOnBackPressed() = voltar()
    })

    val appView = try {
      WebView(this)
    } catch (e: RuntimeException) {
      // Sem WebView instalado ou atualizando.
      mostrarErro()
      return
    }
    app = appView
    if (BuildConfig.DEBUG) WebView.setWebContentsDebuggingEnabled(true)

    url = urlDoApp()
    configurar(appView)
    appView.webViewClient = ClienteDoApp(Uri.parse(url).host)

    // O app fica por baixo, visível (para rodar e desenhar); a tela de carregamento o cobre até ele ficar pronto.
    val tela = layoutInflater.inflate(R.layout.tela_carregando, null)
    carregando = tela
    pontos = tela.findViewById(R.id.pontos)
    setContentView(FrameLayout(this).apply {
      setBackgroundColor(getColor(R.color.fundo))
      addView(appView)
      addView(tela)
    })
    // Os pontos só entram depois de ~2 s: se o app abrir antes, só se vê o logo.
    principal.postDelayed({ mostrarPontos() }, ATRASO_PONTOS_MS)
    carregarApp()
    appView.requestFocus()
  }

  /** Deep link com o app aberto: troca a rota na página já carregada. */
  override fun onNewIntent(intent: Intent) {
    super.onNewIntent(intent)
    setIntent(intent)
    val rota = Links.rota(intent.data) ?: return
    val web = app ?: return
    if (revelado) {
      // A rota só tem dígitos e barras (Links.rota): segura dentro da string do script.
      web.evaluateJavascript("location.hash = '#$rota'", null)
    } else {
      url = comRota(url, rota)
      carregarApp()
    }
  }

  /**
   * Botão ☰ (`KEYCODE_MENU`) dos controles que o têm: abre ou fecha a coluna de navegação.
   * O WebView não garante entregar essa tecla à página, então ela é interceptada aqui
   * (aperto e soltura) e repassada pela ponte, uma vez por aperto (src/app/ponte.ts).
   */
  override fun dispatchKeyEvent(event: KeyEvent): Boolean {
    if (event.keyCode != KeyEvent.KEYCODE_MENU) return super.dispatchKeyEvent(event)
    if (event.action == KeyEvent.ACTION_DOWN && event.repeatCount == 0 && revelado) {
      app?.evaluateJavascript("window.readOnTV && window.readOnTV.menu()", null)
    }
    return true
  }

  override fun onResume() {
    super.onResume()
    app?.onResume()
  }

  override fun onPause() {
    app?.onPause()
    super.onPause()
  }

  override fun onDestroy() {
    principal.removeCallbacksAndMessages(null)
    pararAnimacoes()
    disco.shutdown()
    app?.destroy()
    carregando = null
    app = null
    super.onDestroy()
  }

  private fun configurar(web: WebView) {
    web.setBackgroundColor(getColor(R.color.fundo))
    web.settings.apply {
      javaScriptEnabled = true
      domStorageEnabled = true
      allowFileAccess = false
      allowContentAccess = false
    }
    // Ponte página → app (window.ReadOnTVNativo), injetada só na origem do Read on TV e
    // registrada antes do loadUrl. A página manda a matéria aberta; ela vai ao Watch Next.
    if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
      val origem = Uri.parse(url).let { "${it.scheme}://${it.authority}" }
      WebViewCompat.addWebMessageListener(web, "ReadOnTVNativo", setOf(origem)) { _, mensagem, _, _, _ ->
        val texto = mensagem.data
        if (texto != null) disco.execute { WatchNext.gravar(applicationContext, texto) }
      }
    }
  }

  /**
   * Voltar: pergunta à página se ela trata a tecla (src/app/ponte.ts). Antes de o app
   * aparecer, ou se a página disser que não, fecha.
   */
  private fun voltar() {
    val web = app
    if (web == null || !revelado) {
      finish()
      return
    }
    web.evaluateJavascript("!!(window.readOnTV && window.readOnTV.voltar())") { tratou ->
      if (tratou != "true") finish()
    }
  }

  /**
   * Zera o sinal de falha aqui, e não no onPageStarted: o erro HTTP da página principal
   * chega antes do onPageStarted e seria apagado.
   */
  private fun carregarApp() {
    falhou = false
    app?.loadUrl(url)
  }

  /**
   * Release: sempre o servidor. Debug: a URL do intent, se houver. Com um deep link do app,
   * a rota dele vai no hash.
   */
  private fun urlDoApp(): String {
    val dados = intent?.data
    var base = BuildConfig.URL_APP
    if (BuildConfig.DEBUG && dados != null && (dados.scheme == "http" || dados.scheme == "https")) {
      base = dados.toString()
    }
    val rota = Links.rota(dados) ?: return base
    return comRota(base, rota)
  }

  private fun comRota(url: String, rota: String) = url.substringBefore('#') + "#" + rota

  /** O app abriu sem erro: espera o canvas do Lightning existir e então tira a tela local. */
  private fun esperarCanvas(tentativa: Int = 0) {
    val web = app ?: return
    web.evaluateJavascript("!!document.querySelector('canvas')") { pronto ->
      if (pronto == "true" || tentativa >= MAX_TENTATIVAS_CANVAS) revelar()
      else principal.postDelayed({ esperarCanvas(tentativa + 1) }, INTERVALO_CANVAS_MS)
    }
  }

  private fun mostrarPontos() {
    val p = pontos ?: return
    p.visibility = View.VISIBLE
    (p.drawable as? Animatable)?.start()
  }

  /** Para a pulsação dos pontos e o fade-out, se ainda rodam. */
  private fun pararAnimacoes() {
    principal.removeCallbacksAndMessages(null)
    (pontos?.drawable as? Animatable)?.stop()
    carregando?.animate()?.cancel()
  }

  /** Tira a tela de carregamento, respeitando um tempo mínimo para a marca não piscar. */
  private fun revelar() {
    if (revelado) return
    val falta = abertoEm + TEMPO_MINIMO_MS - SystemClock.uptimeMillis()
    if (falta > 0) {
      principal.postDelayed({ revelar() }, falta)
      return
    }
    revelado = true
    val tela = carregando
    if (tela == null) return
    // Fade-out único da tela inteira (camada de hardware), revelando o app já desenhado por baixo.
    tela.animate().alpha(0f).setDuration(FADE_MS).withLayer().withEndAction {
      (tela.parent as? FrameLayout)?.removeView(tela)
      pararAnimacoes()
      carregando = null
      pontos = null
    }
    app?.requestFocus()
  }

  /** Sem rede ou servidor fora: avisa na tela local e tenta de novo daqui a pouco. */
  private fun tentarDeNovo() {
    carregando?.findViewById<View>(R.id.aviso)?.visibility = View.VISIBLE
    principal.postDelayed({ carregarApp() }, NOVA_TENTATIVA_MS)
  }

  private fun esconderBarras() {
    WindowCompat.setDecorFitsSystemWindows(window, false)
    WindowInsetsControllerCompat(window, window.decorView).apply {
      hide(WindowInsetsCompat.Type.systemBars())
      systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
    }
  }

  private fun mostrarErro() {
    pararAnimacoes()
    setContentView(TextView(this).apply {
      setText(R.string.erro_webview)
      setTextColor(getColor(R.color.texto))
      setBackgroundColor(getColor(R.color.fundo))
      textSize = 28f
      gravity = Gravity.CENTER
    })
    app?.visibility = View.GONE
  }

  /** WebView do app: só navega no host do servidor (TV-WB: nada de abrir outro site ou o navegador). */
  private inner class ClienteDoApp(private val host: String?) : WebViewClient() {
    override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean =
      request.url.host != host

    override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
      // Só a página principal: uma foto ou um feed que falha não derruba a tela.
      if (request.isForMainFrame) falhou = true
    }

    override fun onReceivedHttpError(view: WebView, request: WebResourceRequest, response: WebResourceResponse) {
      if (request.isForMainFrame) falhou = true
    }

    override fun onPageFinished(view: WebView, url: String?) {
      if (revelado) return
      if (falhou) tentarDeNovo() else esperarCanvas()
    }

    override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean {
      mostrarErro()
      return true // tratado: o app não cai
    }
  }

  private companion object {
    /** A marca fica ao menos 1 s, mesmo com o servidor rápido: evita um piscar. */
    const val TEMPO_MINIMO_MS = 1000L
    const val ATRASO_PONTOS_MS = 2000L
    const val FADE_MS = 200L
    const val NOVA_TENTATIVA_MS = 5000L
    const val INTERVALO_CANVAS_MS = 250L
    /** 10 s: se o canvas não aparecer, mostra o que houver (o app trata os próprios erros). */
    const val MAX_TENTATIVAS_CANVAS = 40
  }
}
