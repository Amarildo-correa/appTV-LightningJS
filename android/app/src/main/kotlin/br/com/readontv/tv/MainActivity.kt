package br.com.readontv.tv

import android.annotation.SuppressLint
import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.view.Gravity
import android.view.View
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.TextView
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.webkit.WebViewAssetLoader

/**
 * O Read on TV vem do servidor (`BuildConfig.URL_APP`, o GitHub Pages): mudar a UI não exige
 * nova versão na loja. Dentro do APK só há `assets/carregando.html` (marca + animação leve),
 * mostrada por cima enquanto o app do servidor carrega por baixo, e sem rede.
 *
 * No build de debug, uma URL passada pelo intent (`am start -d <url>`) substitui a do servidor.
 */
class MainActivity : ComponentActivity() {
  private val principal = Handler(Looper.getMainLooper())
  private var app: WebView? = null
  private var carregando: WebView? = null
  private var url = ""
  private var abertoEm = 0L
  private var falhou = false
  private var revelado = false

  @SuppressLint("SetJavaScriptEnabled")
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    esconderBarras()
    abertoEm = SystemClock.uptimeMillis()

    // TV-DB: Voltar leva à tela inicial da TV.
    onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
      override fun handleOnBackPressed() = finish()
    })

    val (appView, carregandoView) = try {
      WebView(this) to WebView(this)
    } catch (e: RuntimeException) {
      // Sem WebView instalado ou atualizando.
      mostrarErro()
      return
    }
    app = appView
    carregando = carregandoView
    if (BuildConfig.DEBUG) WebView.setWebContentsDebuggingEnabled(true)

    url = urlDoApp()
    configurar(appView)
    appView.webViewClient = ClienteDoApp(Uri.parse(url).host)
    configurar(carregandoView)
    carregandoView.webViewClient = ClienteDaTelaLocal(this)

    // O app fica por baixo, visível (para rodar e desenhar); a tela local o cobre até ele ficar pronto.
    setContentView(FrameLayout(this).apply {
      setBackgroundColor(getColor(R.color.fundo))
      addView(appView)
      addView(carregandoView)
    })
    carregandoView.loadUrl(TELA_LOCAL)
    carregarApp()
    appView.requestFocus()
  }

  override fun onResume() {
    super.onResume()
    app?.onResume()
    carregando?.onResume()
  }

  override fun onPause() {
    app?.onPause()
    carregando?.onPause()
    super.onPause()
  }

  override fun onDestroy() {
    principal.removeCallbacksAndMessages(null)
    carregando?.destroy()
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
  }

  /**
   * Zera o sinal de falha aqui, e não no onPageStarted: o erro HTTP da página principal
   * chega antes do onPageStarted e seria apagado.
   */
  private fun carregarApp() {
    falhou = false
    app?.loadUrl(url)
  }

  /** Release: sempre o servidor. Debug: a URL do intent, se houver. */
  private fun urlDoApp(): String {
    if (BuildConfig.DEBUG) {
      val url = intent?.data
      if (url != null && (url.scheme == "http" || url.scheme == "https")) return url.toString()
    }
    return BuildConfig.URL_APP
  }

  /** O app abriu sem erro: espera o canvas do Lightning existir e então tira a tela local. */
  private fun esperarCanvas(tentativa: Int = 0) {
    val web = app ?: return
    web.evaluateJavascript("!!document.querySelector('canvas')") { pronto ->
      if (pronto == "true" || tentativa >= MAX_TENTATIVAS_CANVAS) revelar()
      else principal.postDelayed({ esperarCanvas(tentativa + 1) }, INTERVALO_CANVAS_MS)
    }
  }

  /** Tira a tela local, respeitando um tempo mínimo para a marca não piscar. */
  private fun revelar() {
    if (revelado) return
    val falta = abertoEm + TEMPO_MINIMO_MS - SystemClock.uptimeMillis()
    if (falta > 0) {
      principal.postDelayed({ revelar() }, falta)
      return
    }
    revelado = true
    carregando?.let { tela ->
      (tela.parent as? FrameLayout)?.removeView(tela)
      tela.destroy()
    }
    carregando = null
    app?.requestFocus()
  }

  /** Sem rede ou servidor fora: avisa na tela local e tenta de novo daqui a pouco. */
  private fun tentarDeNovo() {
    carregando?.evaluateJavascript("window.semRede && window.semRede(true)", null)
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
    principal.removeCallbacksAndMessages(null)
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

  /** WebView da tela local: serve `assets/` por https://appassets.androidplatform.net/ e não navega. */
  private inner class ClienteDaTelaLocal(activity: ComponentActivity) : WebViewClient() {
    private val assets = WebViewAssetLoader.Builder()
      .addPathHandler("/", WebViewAssetLoader.AssetsPathHandler(activity))
      .build()

    override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? =
      assets.shouldInterceptRequest(request.url)

    override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest) = true

    override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean {
      mostrarErro()
      return true
    }
  }

  private companion object {
    const val TELA_LOCAL = "https://appassets.androidplatform.net/carregando.html"
    /** A marca fica ao menos 1 s, mesmo com o servidor rápido: evita um piscar. */
    const val TEMPO_MINIMO_MS = 1000L
    const val NOVA_TENTATIVA_MS = 5000L
    const val INTERVALO_CANVAS_MS = 250L
    /** 10 s: se o canvas não aparecer, mostra o que houver (o app trata os próprios erros). */
    const val MAX_TENTATIVAS_CANVAS = 40
  }
}
