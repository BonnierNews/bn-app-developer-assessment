package se.bonniernews.news.data

interface NewsApi {
    suspend fun fetchNews(page: Int, pageSize: Int, category: String? = null): NewsPage
    suspend fun fetchCategories(): List<Category>
}
