package br.com.readontv.tv

import android.net.Uri

/**
 * Deep links do app: `readontv://materia/<id>` abre a matéria, que no Read on TV é a rota
 * `#/materia/<id>` (`id` = número do guid da Agência Brasil). Só números passam: o id vai
 * para a URL e para um script da página.
 */
object Links {
  private const val ESQUEMA = "readontv"
  private const val MATERIA = "materia"
  private val ID = Regex("\\d{1,12}")

  fun daMateria(id: String): Uri = Uri.parse("$ESQUEMA://$MATERIA/$id")

  fun idValido(id: String): Boolean = ID.matches(id)

  /** Rota do Read on TV para o link (ex.: "/materia/123"), ou null se não for um link do app. */
  fun rota(uri: Uri?): String? {
    if (uri == null || uri.scheme != ESQUEMA || uri.host != MATERIA) return null
    val id = uri.pathSegments.singleOrNull() ?: return null
    return if (idValido(id)) "/$MATERIA/$id" else null
  }
}
