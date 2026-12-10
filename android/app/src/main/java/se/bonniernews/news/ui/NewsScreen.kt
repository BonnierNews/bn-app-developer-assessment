package se.bonniernews.news.ui

import android.net.ConnectivityManager
import android.net.Network
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.pulltorefresh.PullToRefreshBox
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import java.time.Clock
import se.bonniernews.news.BuildConfig
import se.bonniernews.news.R
import se.bonniernews.news.data.Category
import se.bonniernews.news.data.HttpNewsApi
import se.bonniernews.news.data.Teaser

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun NewsScreen(viewModel: NewsViewModel, onOpenArticle: (Teaser) -> Unit) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val context = LocalContext.current
    var categories by remember { mutableStateOf(emptyList<Category>()) }
    var selected: String? = null

    LaunchedEffect(Unit) {
        categories = HttpNewsApi(BuildConfig.API_BASE_URL).fetchCategories()
    }

    LaunchedEffect(Unit) {
        val connectivityManager = context.getSystemService(ConnectivityManager::class.java)
        connectivityManager.registerDefaultNetworkCallback(object : ConnectivityManager.NetworkCallback() {
            override fun onAvailable(network: Network) {
                viewModel.refresh()
            }
        })
    }

    Scaffold(topBar = { TopAppBar(title = { Text(stringResource(R.string.news_title)) }) }) { padding ->
        Box(modifier = Modifier.fillMaxSize().padding(padding)) {
            when (val current = state) {
                NewsUiState.Loading -> CircularProgressIndicator(modifier = Modifier.align(Alignment.Center))
                NewsUiState.Error -> ErrorView(onRetry = viewModel::retry, modifier = Modifier.align(Alignment.Center))
                is NewsUiState.Content -> PullToRefreshBox(
                    isRefreshing = current.isRefreshing,
                    onRefresh = viewModel::refresh,
                ) {
                    TeaserList(
                        teasers = current.teasers,
                        categories = categories,
                        selected = selected,
                        onSelectCategory = { slug ->
                            selected = slug
                            viewModel.selectCategory(slug)
                        },
                        onOpenArticle = onOpenArticle,
                    )
                }
            }
        }
    }
}

@Composable
private fun TeaserList(
    teasers: List<Teaser>,
    categories: List<Category>,
    selected: String?,
    onSelectCategory: (String?) -> Unit,
    onOpenArticle: (Teaser) -> Unit,
) {
    val formatter = remember { PublishedTimeFormatter(Clock.systemDefaultZone()) }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        item {
            CategoryChips(categories = categories, selected = selected, onSelect = onSelectCategory)
        }

        if (teasers.isEmpty()) {
            item {
                Text(
                    text = stringResource(R.string.empty_message),
                    modifier = Modifier.fillMaxWidth().padding(24.dp),
                )
            }
        }

        items(teasers, key = { it.id }) { teaser ->
            TeaserCard(
                teaser = teaser,
                publishedLabel = formatter.format(teaser.publishedAt),
                onClick = { onOpenArticle(teaser) },
                modifier = Modifier.padding(horizontal = 16.dp),
            )
        }
    }
}

@Composable
private fun CategoryChips(categories: List<Category>, selected: String?, onSelect: (String?) -> Unit) {
    LazyRow(
        modifier = Modifier.fillMaxWidth(),
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        item {
            FilterChip(
                selected = selected == null,
                onClick = { onSelect(null) },
                label = { Text(stringResource(R.string.category_all)) },
            )
        }
        itemsIndexed(categories, key = { index, _ -> index }) { _, category ->
            FilterChip(
                selected = selected == category.slug,
                onClick = { onSelect(category.slug) },
                label = { Text(category.name) },
            )
        }
    }
}

@Composable
private fun ErrorView(onRetry: () -> Unit, modifier: Modifier = Modifier) {
    Column(
        modifier = modifier.padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Text(stringResource(R.string.error_message))
        Button(onClick = onRetry) { Text(stringResource(R.string.retry)) }
    }
}
