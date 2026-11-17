package se.bonniernews.news.ui

import java.net.URI

object ArticleLinks {
    fun isOpenable(url: String): Boolean =
        runCatching { URI(url) }.getOrNull()?.let { it.scheme == "https" && !it.host.isNullOrEmpty() } ?: false
}
