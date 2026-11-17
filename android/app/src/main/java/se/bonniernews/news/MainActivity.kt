package se.bonniernews.news

import android.content.Intent
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.material3.MaterialTheme
import androidx.core.net.toUri
import androidx.lifecycle.viewmodel.compose.viewModel
import se.bonniernews.news.ui.ArticleLinks
import se.bonniernews.news.ui.NewsScreen
import se.bonniernews.news.ui.NewsViewModel

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            MaterialTheme {
                NewsScreen(
                    viewModel = viewModel(factory = NewsViewModel.Factory),
                    onOpenArticle = { teaser ->
                        if (ArticleLinks.isOpenable(teaser.url)) {
                            startActivity(Intent(Intent.ACTION_VIEW, teaser.url.toUri()))
                        }
                    },
                )
            }
        }
    }
}
