package se.bonniernews.news.ui

import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class ArticleLinksTest {

    @Test
    fun `only https urls with a host are openable`() {
        assertTrue(ArticleLinks.isOpenable("https://www.example.com/artikel/1"))
        assertFalse(ArticleLinks.isOpenable("http://www.example.com/artikel/1"))
        assertFalse(ArticleLinks.isOpenable("javascript:alert(1)"))
        assertFalse(ArticleLinks.isOpenable("intent://scan/#Intent;scheme=zxing;end"))
        assertFalse(ArticleLinks.isOpenable("https:///no-host"))
        assertFalse(ArticleLinks.isOpenable("not a url"))
    }
}
