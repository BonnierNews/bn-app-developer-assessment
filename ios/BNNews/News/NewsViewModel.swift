import Foundation
import UIKit

@MainActor
final class NewsViewModel: ObservableObject {
    enum State: Equatable {
        case loading
        case error
        case content([Teaser])
    }

    static let pageSize = 20

    @Published private(set) var state: State = .loading
    private let api: NewsAPI
    private var selectedCategory: String?

    init(api: NewsAPI) {
        self.api = api
        NotificationCenter.default.addObserver(
            forName: UIApplication.willEnterForegroundNotification,
            object: nil,
            queue: .main
        ) { _ in
            Task { await self.refresh() }
        }
    }

    func load() async {
        state = .loading
        do {
            state = .content(try await fetchFirstPage())
        } catch {
            state = .error
        }
    }

    func refresh() async {
        guard case .content = state else { return }
        do {
            state = .content(try await fetchFirstPage())
        } catch {
            // Keep showing the current content when a refresh fails.
        }
    }

    func selectCategory(_ slug: String?) async {
        selectedCategory = slug
        await load()
    }

    private func fetchFirstPage() async throws -> [Teaser] {
        try await api.fetchNews(page: 1, pageSize: Self.pageSize, category: selectedCategory).items
    }
}
