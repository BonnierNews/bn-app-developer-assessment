package se.bonniernews.news.data

import java.io.IOException
import java.time.Instant
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json
import okhttp3.HttpUrl
import okhttp3.HttpUrl.Companion.toHttpUrl
import okhttp3.OkHttpClient
import okhttp3.Request

class HttpNewsApi(
    baseUrl: String,
    private val client: OkHttpClient = OkHttpClient(),
) : NewsApi {

    private val baseUrl = baseUrl.toHttpUrl()
    private val json = Json { ignoreUnknownKeys = true }

    override suspend fun fetchNews(page: Int, pageSize: Int, category: String?): NewsPage {
        val url = baseUrl.newBuilder()
            .addPathSegments("api/news")
            .addQueryParameter("page", page.toString())
            .addQueryParameter("pageSize", pageSize.toString())
            .apply { category?.let { addQueryParameter("category", it) } }
            .build()
        val dto = json.decodeFromString<NewsPageDto>(get(url))
        return NewsPage(items = dto.items.map { it.toTeaser() }, page = dto.page, hasMore = dto.hasMore)
    }

    override suspend fun fetchCategories(): List<Category> {
        val url = baseUrl.newBuilder().addPathSegments("api/categories").build()
        return json.decodeFromString<CategoriesDto>(get(url)).items.map { it.toCategory() }
    }

    private suspend fun get(url: HttpUrl): String = withContext(Dispatchers.IO) {
        client.newCall(Request.Builder().url(url).build()).execute().use { response ->
            if (!response.isSuccessful) throw IOException("Unexpected HTTP ${response.code} for $url")
            response.body?.string() ?: throw IOException("Empty body for $url")
        }
    }
}

@Serializable
private data class NewsPageDto(val items: List<TeaserDto>, val page: Int, val hasMore: Boolean)

@Serializable
private data class CategoriesDto(val items: List<CategoryDto>)

@Serializable
private data class CategoryDto(val slug: String, val name: String) {
    fun toCategory() = Category(slug = slug, name = name)
}

@Serializable
private data class TeaserDto(
    val id: String,
    val title: String,
    val lead: String,
    val imageUrl: String? = null,
    val isPremium: Boolean,
    val url: String,
    val category: CategoryDto,
    val publishedAt: String,
) {
    fun toTeaser() = Teaser(
        id = id,
        title = title,
        lead = lead,
        imageUrl = imageUrl,
        isPremium = isPremium,
        url = url,
        category = category.toCategory(),
        publishedAt = Instant.parse(publishedAt),
    )
}
