package dev.teste;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/** WebView em tela cheia para testar o app no emulador. A URL vem do intent (-d) ou do padrão abaixo. */
public class Main extends Activity {
  private static final String URL_PADRAO = "http://10.0.2.2:4174/";

  @Override
  protected void onCreate(Bundle estado) {
    super.onCreate(estado);
    WebView.setWebContentsDebuggingEnabled(true);
    WebView web = new WebView(this);
    WebSettings ajustes = web.getSettings();
    ajustes.setJavaScriptEnabled(true);
    ajustes.setDomStorageEnabled(true);
    web.setWebViewClient(new WebViewClient());
    setContentView(web);
    String url = getIntent().getDataString();
    web.loadUrl(url != null ? url : URL_PADRAO);
    web.requestFocus();
  }
}
