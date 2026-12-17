package se.bonniernews.news.ui

import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.viewModelScope
import androidx.lifecycle.viewmodel.initializer
import androidx.lifecycle.viewmodel.viewModelFactory
import kotlin.coroutines.cancellation.CancellationException
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import se.bonniernews.news.BuildConfig
import se.bonniernews.news.data.HttpNewsApi
import se.bonniernews.news.data.NewsApi
import se.bonniernews.news.data.Teaser

sealed interface NewsUiState {
    data object Loading : NewsUiState
    data object Error : NewsUiState
    data class Content(val teasers: List<Teaser>, val isRefreshing: Boolean = false) : NewsUiState
}

class NewsViewModel(private val api: NewsApi) : ViewModel() {

    private val _state = MutableStateFlow<NewsUiState>(NewsUiState.Loading)
    val state: StateFlow<NewsUiState> = _state.asStateFlow()

    private var loadJob: Job? = null
    private var selectedCategory: String? = null

    init {
        load()
    }

    fun retry() {
        _state.value = NewsUiState.Loading
        load()
    }

    fun refresh() {
        val content = _state.value as? NewsUiState.Content ?: return
        _state.value = content.copy(isRefreshing = true)
        load()
    }

    fun selectCategory(slug: String?) {
        selectedCategory = slug
        _state.value = NewsUiState.Loading
        viewModelScope.launch {
            try {
                val page = api.fetchNews(page = 1, pageSize = PAGE_SIZE, category = selectedCategory)
                _state.value = NewsUiState.Content(page.items)
            } catch (e: Exception) {
                _state.value = NewsUiState.Error
            }
        }
    }

    private fun load() {
        loadJob?.cancel()
        loadJob = viewModelScope.launch {
            try {
                val page = api.fetchNews(page = 1, pageSize = PAGE_SIZE, category = selectedCategory)
                _state.value = NewsUiState.Content(page.items)
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                _state.update { current ->
                    if (current is NewsUiState.Content) current.copy(isRefreshing = false) else NewsUiState.Error
                }
            }
        }
    }

    companion object {
        const val PAGE_SIZE = 20

        val Factory: ViewModelProvider.Factory = viewModelFactory {
            initializer { NewsViewModel(HttpNewsApi(BuildConfig.API_BASE_URL)) }
        }
    }
}
