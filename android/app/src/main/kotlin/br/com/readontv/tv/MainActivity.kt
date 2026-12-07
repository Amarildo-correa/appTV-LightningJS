package br.com.readontv.tv

import android.annotation.SuppressLint
import android.graphics.Color
import android.os.Bundle
import android.view.Gravity
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.TextView
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.webkit.WebViewAssetLoader

/**
 * Um WebView em tela cheia com o Read on TV (o dist/ do repositório, nos assets do APK,
 * servido por https://appassets.androidplatform.net/). O RSS e as fotos vêm da rede.
 *
 * No build de debug, uma URL passada pelo intent (`am start -d <url>`) substitui os assets.
 */
class MainActivity : ComponentActivity() {
  private var web: WebView? = null

  @SuppressLint("SetJavaScriptEnabled")
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    esconderBarras()

    // TV-DB: Voltar leva à tela inicial da TV.
    onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
      override fun handleOnBackPressed() = finish()
    })

    val webView = try {
      WebView(this)
    } catch (e: RuntimeException) {
      // Sem WebView instalado ou atualizando.
      mostrarErro()
      return
    }
    web = webView

    if (BuildConfig.DEBUG) WebView.setWebContentsDebuggingEnabled(true)

    webView.setBackgroundColor(getColor(R.color.fundo))
    webView.settings.apply {
      javaScriptEnabled = true
      domStorageEnabled = true
      // Os assets passam pelo AssetLoader; acesso direto a arquivos fica desligado.
      allowFileAccess = false
      allowContentAccess = false
    }

    val assetLoader = WebViewAssetLoader.Builder()
      .addPathHandler("/", WebViewAssetLoader.AssetsPathHandler(this))
      .build()

    webView.webViewClient = object : WebViewClient() {
      override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? =
        assetLoader.shouldInterceptRequest(request.url)

      override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
        // Só a página principal: uma foto ou um feed que falha não derruba a tela.
        if (request.isForMainFrame) mostrarErro()
      }

      override fun onRenderProcessGone(view: WebView, detail: android.webkit.RenderProcessGoneDetail): Boolean {
        mostrarErro()
        return true // tratado: o app não cai
      }
    }

    setContentView(webView)
    webView.requestFocus()

    if (savedInstanceState != null) webView.restoreState(savedInstanceState)
    else webView.loadUrl(urlInicial())
  }

  override fun onSaveInstanceState(outState: Bundle) {
    super.onSaveInstanceState(outState)
    web?.saveState(outState)
  }

  override fun onResume() {
    super.onResume()
    web?.onResume()
  }

  override fun onPause() {
    web?.onPause()
    super.onPause()
  }

  override fun onDestroy() {
    web?.destroy()
    web = null
    super.onDestroy()
  }

  /** Release: sempre os assets. Debug: a URL do intent, se houver. */
  private fun urlInicial(): String {
    if (BuildConfig.DEBUG) {
      val url = intent?.data
      if (url != null && (url.scheme == "http" || url.scheme == "https")) return url.toString()
    }
    return "https://appassets.androidplatform.net/index.html"
  }

  private fun esconderBarras() {
    WindowCompat.setDecorFitsSystemWindows(window, false)
    WindowInsetsControllerCompat(window, window.decorView).apply {
      hide(WindowInsetsCompat.Type.systemBars())
      systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
    }
  }

  private fun mostrarErro() {
    web?.visibility = android.view.View.GONE
    val aviso = TextView(this).apply {
      setText(R.string.erro_webview)
      setTextColor(getColor(R.color.texto))
      setBackgroundColor(Color.TRANSPARENT)
      textSize = 28f
      gravity = Gravity.CENTER
    }
    setContentView(aviso)
  }
}
