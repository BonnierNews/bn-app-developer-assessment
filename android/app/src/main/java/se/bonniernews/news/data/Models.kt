package se.bonniernews.news.data

import java.time.Instant

data class Category(val slug: String, val name: String)

data class Teaser(
    val id: String,
    val title: String,
    val lead: String,
    val imageUrl: String?,
    val isPremium: Boolean,
    val url: String,
    val category: Category,
    val publishedAt: Instant,
)

data class NewsPage(
    val items: List<Teaser>,
    val page: Int,
    val hasMore: Boolean,
)
