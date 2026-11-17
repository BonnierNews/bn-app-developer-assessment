package se.bonniernews.news.ui

import java.time.Clock
import java.time.Instant
import java.time.ZoneId
import org.junit.Assert.assertEquals
import org.junit.Test

class PublishedTimeFormatterTest {

    private val stockholm = ZoneId.of("Europe/Stockholm")
    private val formatter = PublishedTimeFormatter(Clock.fixed(Instant.parse("2026-11-17T09:30:00Z"), stockholm))

    @Test
    fun `article published earlier today shows local time`() {
        assertEquals(PublishedLabel.Today("08:15"), formatter.format(Instant.parse("2026-11-17T07:15:00Z")))
    }

    @Test
    fun `article published just after local midnight counts as today even though UTC date is yesterday`() {
        assertEquals(PublishedLabel.Today("00:30"), formatter.format(Instant.parse("2026-11-16T23:30:00Z")))
    }

    @Test
    fun `article published yesterday local time`() {
        assertEquals(PublishedLabel.Yesterday("23:59"), formatter.format(Instant.parse("2026-11-16T22:59:00Z")))
    }

    @Test
    fun `older article this year shows day and month`() {
        assertEquals(PublishedLabel.Date("3 november 14:05"), formatter.format(Instant.parse("2026-11-03T13:05:00Z")))
    }

    @Test
    fun `article from a previous year includes the year`() {
        assertEquals(
            PublishedLabel.Date("30 december 2025 10:00"),
            formatter.format(Instant.parse("2025-12-30T09:00:00Z")),
        )
    }
}
