import Foundation
import Testing
@testable import BNNews

struct PublishedTimeFormatterTests {
    private let formatter = PublishedTimeFormatter(
        timeZone: TimeZone(identifier: "Europe/Stockholm")!,
        now: { date("2026-11-17T09:30:00Z") }
    )

    @Test func earlierTodayShowsLocalTime() {
        #expect(formatter.label(for: date("2026-11-17T07:15:00Z")) == .today("08:15"))
    }

    @Test func justAfterLocalMidnightIsTodayEvenThoughUTCDateIsYesterday() {
        #expect(formatter.label(for: date("2026-11-16T23:30:00Z")) == .today("00:30"))
    }

    @Test func yesterdayInLocalTime() {
        #expect(formatter.label(for: date("2026-11-16T22:59:00Z")) == .yesterday("23:59"))
    }

    @Test func olderThisYearShowsDayAndMonth() {
        #expect(formatter.label(for: date("2026-11-03T13:05:00Z")) == .date("3 november 14:05"))
    }

    @Test func previousYearIncludesYear() {
        #expect(formatter.label(for: date("2025-12-30T09:00:00Z")) == .date("30 december 2025 10:00"))
    }
}
