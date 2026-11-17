package se.bonniernews.news.ui

import java.io.IOException
import java.time.Instant
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.test.StandardTestDispatcher
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.resetMain
import kotlinx.coroutines.test.runTest
import kotlinx.coroutines.test.setMain
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Before
import org.junit.Test
import se.bonniernews.news.data.Category
import se.bonniernews.news.data.NewsApi
import se.bonniernews.news.data.NewsPage
import se.bonniernews.news.data.Teaser

@OptIn(ExperimentalCoroutinesApi::class)
class NewsViewModelTest {

    private val dispatcher = StandardTestDispatcher()

    @Before
    fun setUp() = Dispatchers.setMain(dispatcher)

    @After
    fun tearDown() = Dispatchers.resetMain()

    @Test
    fun `loads the first page on start`() = runTest(dispatcher) {
        val api = FakeNewsApi(mutableListOf(Result.success(page("a", "b"))))
        val viewModel = NewsViewModel(api)
        assertEquals(NewsUiState.Loading, viewModel.state.value)

        advanceUntilIdle()

        assertEquals(listOf("a", "b"), viewModel.contentIds())
        assertEquals(listOf(1 to NewsViewModel.PAGE_SIZE), api.requests)
    }

    @Test
    fun `failed initial load shows error and retry recovers`() = runTest(dispatcher) {
        val api = FakeNewsApi(mutableListOf(Result.failure(IOException()), Result.success(page("a"))))
        val viewModel = NewsViewModel(api)
        advanceUntilIdle()
        assertEquals(NewsUiState.Error, viewModel.state.value)

        viewModel.retry()
        assertEquals(NewsUiState.Loading, viewModel.state.value)
        advanceUntilIdle()

        assertEquals(listOf("a"), viewModel.contentIds())
    }

    @Test
    fun `refresh replaces content`() = runTest(dispatcher) {
        val api = FakeNewsApi(mutableListOf(Result.success(page("a")), Result.success(page("b", "a"))))
        val viewModel = NewsViewModel(api)
        advanceUntilIdle()

        viewModel.refresh()
        assertEquals(true, (viewModel.state.value as NewsUiState.Content).isRefreshing)
        advanceUntilIdle()

        assertEquals(NewsUiState.Content(page("b", "a").items), viewModel.state.value)
    }

    @Test
    fun `failed refresh keeps existing content`() = runTest(dispatcher) {
        val api = FakeNewsApi(mutableListOf(Result.success(page("a")), Result.failure(IOException())))
        val viewModel = NewsViewModel(api)
        advanceUntilIdle()

        viewModel.refresh()
        advanceUntilIdle()

        assertEquals(NewsUiState.Content(page("a").items), viewModel.state.value)
    }

    @Test
    fun `refresh is ignored while initial load is in flight`() = runTest(dispatcher) {
        val gate = CompletableDeferred<NewsPage>()
        val api = object : NewsApi {
            var calls = 0
            override suspend fun fetchNews(page: Int, pageSize: Int, category: String?): NewsPage {
                calls++
                return gate.await()
            }
            override suspend fun fetchCategories() = emptyList<Category>()
        }
        val viewModel = NewsViewModel(api)
        advanceUntilIdle()

        viewModel.refresh()
        gate.complete(page("a"))
        advanceUntilIdle()

        assertEquals(1, api.calls)
        assertEquals(listOf("a"), viewModel.contentIds())
    }

    private fun NewsViewModel.contentIds() = (state.value as NewsUiState.Content).teasers.map { it.id }
}

private class FakeNewsApi(private val responses: MutableList<Result<NewsPage>>) : NewsApi {
    val requests = mutableListOf<Pair<Int, Int>>()

    override suspend fun fetchNews(page: Int, pageSize: Int, category: String?): NewsPage {
        requests += page to pageSize
        return responses.removeAt(0).getOrThrow()
    }

    override suspend fun fetchCategories() = emptyList<Category>()
}

internal fun page(vararg ids: String, pageNumber: Int = 1, hasMore: Boolean = false) = NewsPage(
    items = ids.map { teaser(it) },
    page = pageNumber,
    hasMore = hasMore,
)

internal fun teaser(id: String, category: Category = Category("sverige", "Sverige")) = Teaser(
    id = id,
    title = "Titel $id",
    lead = "Ingress $id",
    imageUrl = null,
    isPremium = false,
    url = "https://www.example.com/$id",
    category = category,
    publishedAt = Instant.parse("2026-11-17T09:00:00Z"),
)
