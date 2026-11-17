package se.bonniernews.news.ui

import java.time.Clock
import java.time.Instant
import java.time.LocalDate
import java.time.format.DateTimeFormatter
import java.util.Locale

sealed interface PublishedLabel {
    data class Today(val time: String) : PublishedLabel
    data class Yesterday(val time: String) : PublishedLabel
    data class Date(val text: String) : PublishedLabel
}

class PublishedTimeFormatter(
    private val clock: Clock,
    locale: Locale = Locale.forLanguageTag("sv-SE"),
) {
    private val timeFormat = DateTimeFormatter.ofPattern("HH:mm", locale)
    private val dateFormat = DateTimeFormatter.ofPattern("d MMMM HH:mm", locale)
    private val dateWithYearFormat = DateTimeFormatter.ofPattern("d MMMM yyyy HH:mm", locale)

    fun format(publishedAt: Instant): PublishedLabel {
        val published = publishedAt.atZone(clock.zone)
        val today = LocalDate.now(clock)
        return when (published.toLocalDate()) {
            today -> PublishedLabel.Today(published.format(timeFormat))
            today.minusDays(1) -> PublishedLabel.Yesterday(published.format(timeFormat))
            else -> {
                val format = if (published.year == today.year) dateFormat else dateWithYearFormat
                PublishedLabel.Date(published.format(format))
            }
        }
    }
}
