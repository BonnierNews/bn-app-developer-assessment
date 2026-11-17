import Foundation
import Observation

@MainActor
@Observable
final class NewsViewModel {
    enum State: Equatable {
        case loading
        case error
        case content([Teaser])
    }

    static let pageSize = 20

    private(set) var state: State = .loading
    private let api: NewsAPI

    init(api: NewsAPI) {
        self.api = api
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

    private func fetchFirstPage() async throws -> [Teaser] {
        try await api.fetchNews(page: 1, pageSize: Self.pageSize, category: nil).items
    }
}
