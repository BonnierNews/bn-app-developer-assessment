import Foundation

struct PublishedTimeFormatter {
    enum Label: Equatable {
        case today(String)
        case yesterday(String)
        case date(String)
    }

    private let calendar: Calendar
    private let now: () -> Date
    private let timeFormatter: DateFormatter
    private let dateFormatter: DateFormatter
    private let dateWithYearFormatter: DateFormatter

    init(
        timeZone: TimeZone = .current,
        locale: Locale = Locale(identifier: "sv_SE"),
        now: @escaping () -> Date = Date.init
    ) {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = timeZone
        calendar.locale = locale
        self.calendar = calendar
        self.now = now
        timeFormatter = Self.makeFormatter("HH:mm", calendar: calendar)
        dateFormatter = Self.makeFormatter("d MMMM HH:mm", calendar: calendar)
        dateWithYearFormatter = Self.makeFormatter("d MMMM yyyy HH:mm", calendar: calendar)
    }

    func label(for publishedAt: Date) -> Label {
        let today = now()
        if calendar.isDate(publishedAt, inSameDayAs: today) {
            return .today(timeFormatter.string(from: publishedAt))
        }
        if let yesterday = calendar.date(byAdding: .day, value: -1, to: today),
           calendar.isDate(publishedAt, inSameDayAs: yesterday) {
            return .yesterday(timeFormatter.string(from: publishedAt))
        }
        let sameYear = calendar.component(.year, from: publishedAt) == calendar.component(.year, from: today)
        return .date((sameYear ? dateFormatter : dateWithYearFormatter).string(from: publishedAt))
    }

    private static func makeFormatter(_ format: String, calendar: Calendar) -> DateFormatter {
        let formatter = DateFormatter()
        formatter.calendar = calendar
        formatter.locale = calendar.locale
        formatter.timeZone = calendar.timeZone
        formatter.dateFormat = format
        return formatter
    }
}

extension PublishedTimeFormatter.Label {
    var text: String {
        switch self {
        case .today(let time): String(localized: "published.today \(time)")
        case .yesterday(let time): String(localized: "published.yesterday \(time)")
        case .date(let text): text
        }
    }
}
