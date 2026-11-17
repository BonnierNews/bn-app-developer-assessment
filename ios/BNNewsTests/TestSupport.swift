import Foundation
@testable import BNNews

final class FakeNewsAPI: NewsAPI, @unchecked Sendable {
    struct Request: Equatable {
        let page: Int
        let pageSize: Int
        let category: String?
    }

    var responses: [Result<NewsPage, Error>]
    private(set) var requests: [Request] = []

    init(responses: [Result<NewsPage, Error>]) {
        self.responses = responses
    }

    func fetchNews(page: Int, pageSize: Int, category: String?) async throws -> NewsPage {
        requests.append(Request(page: page, pageSize: pageSize, category: category))
        return try responses.removeFirst().get()
    }

    func fetchCategories() async throws -> [BNNews.Category] { [] }
}

struct TestError: Error {}

func makePage(_ ids: String..., page: Int = 1, hasMore: Bool = false) -> NewsPage {
    NewsPage(items: ids.map { makeTeaser($0) }, page: page, hasMore: hasMore)
}

func makeTeaser(_ id: String, category: BNNews.Category = BNNews.Category(slug: "sverige", name: "Sverige")) -> Teaser {
    Teaser(
        id: id,
        title: "Titel \(id)",
        lead: "Ingress \(id)",
        imageUrl: nil,
        isPremium: false,
        url: "https://www.example.com/\(id)",
        category: category,
        publishedAt: Date(timeIntervalSince1970: 0)
    )
}

func date(_ iso: String) -> Date {
    try! Date(iso, strategy: .iso8601)
}
