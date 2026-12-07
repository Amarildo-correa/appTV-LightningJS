package br.com.readontv.tv

import android.content.Context
import android.net.Uri
import android.util.Log
import androidx.tvprovider.media.tv.TvContractCompat
import androidx.tvprovider.media.tv.TvContractCompat.WatchNextPrograms
import androidx.tvprovider.media.tv.WatchNextProgram
import org.json.JSONException
import org.json.JSONObject

/**
 * Fileira Watch Next (Play Next) da tela inicial: cada matéria aberta vira um item com o
 * deep link dela (`readontv://materia/<id>`, ver [Links]).
 *
 * Atenção: a diretriz do Watch Next limita os itens a filmes e episódios; notícia fica fora
 * dela e pode pesar na revisão da Play (decisão do autor, consciente disso).
 *
 * Tipo `WATCHLIST` (sem posição de leitura, que `CONTINUE` exige) e programa `CLIP`. Um
 * item por matéria (`internalProviderId` = id); no máximo [LIMITE] itens do app, os mais
 * antigos saem. Item que o usuário tirou da fileira (não navegável) não volta.
 *
 * Pronto para o futuro: a gravação funciona (no emulador GoogleTV_16 o provider devolve a
 * linha), mas a fileira "Continuar assistindo" do Google TV só deve mostrar o item com o app
 * publicado por uma conta de desenvolvedor do Google Play.
 *
 * Roda fora da thread principal: consulta e grava no provider.
 */
object WatchNext {
  private const val TAG = "ReadOnTV"
  private const val LIMITE = 10
  private const val MAX_TITULO = 200

  /** Mensagem da página: `{"id": "123", "titulo": "...", "imagem": "https://..."}`. */
  fun gravar(contexto: Context, mensagem: String) {
    val dados = try {
      JSONObject(mensagem)
    } catch (e: JSONException) {
      return
    }
    val id = dados.optString("id")
    val titulo = dados.optString("titulo").trim().take(MAX_TITULO)
    val imagem = dados.optString("imagem")
    if (!Links.idValido(id) || titulo.isEmpty()) return
    val poster = Uri.parse(imagem).takeIf { it.scheme == "https" }

    try {
      gravarNoProvider(contexto, id, titulo, poster)
    } catch (e: RuntimeException) {
      // SecurityException (permissão revogada) ou provider ausente: o app segue sem a fileira.
      Log.w(TAG, "Watch Next indisponível", e)
    }
  }

  private fun gravarNoProvider(contexto: Context, id: String, titulo: String, poster: Uri?) {
    val resolver = contexto.contentResolver
    val meus = mutableListOf<WatchNextProgram>()
    resolver.query(WatchNextPrograms.CONTENT_URI, WatchNextProgram.PROJECTION, null, null, null)
      ?.use { cursor -> while (cursor.moveToNext()) meus.add(WatchNextProgram.fromCursor(cursor)) }

    val existente = meus.firstOrNull { it.internalProviderId == id }
    if (existente != null && !existente.isBrowsable) {
      Log.d(TAG, "Watch Next: matéria $id tirada da fileira pelo usuário; não volta")
      return
    }

    val programa = WatchNextProgram.Builder()
      .setType(WatchNextPrograms.TYPE_CLIP)
      .setWatchNextType(WatchNextPrograms.WATCH_NEXT_TYPE_WATCHLIST)
      .setLastEngagementTimeUtcMillis(System.currentTimeMillis())
      .setTitle(titulo)
      .setIntentUri(Links.daMateria(id))
      .setInternalProviderId(id)
      .apply {
        if (poster != null) {
          setPosterArtUri(poster)
          setPosterArtAspectRatio(WatchNextPrograms.ASPECT_RATIO_16_9)
        }
      }
      .build()
      .toContentValues()

    if (existente != null) {
      resolver.update(TvContractCompat.buildWatchNextProgramUri(existente.id), programa, null, null)
      Log.d(TAG, "Watch Next: matéria $id atualizada")
      return
    }
    val novo = resolver.insert(WatchNextPrograms.CONTENT_URI, programa)
    Log.d(TAG, "Watch Next: matéria $id gravada em $novo")

    // O novo entra; acima do limite, saem os mais antigos (o existente não conta: foi atualizado).
    val excesso = meus.size + 1 - LIMITE
    if (excesso > 0) {
      meus.sortedBy { it.lastEngagementTimeUtcMillis }.take(excesso).forEach {
        resolver.delete(TvContractCompat.buildWatchNextProgramUri(it.id), null, null)
      }
    }
  }
}
