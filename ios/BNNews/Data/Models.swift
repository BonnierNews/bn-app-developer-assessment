import Foundation

struct Category: Codable, Equatable, Hashable {
    let slug: String
    let name: String
}

struct Teaser: Codable, Equatable, Identifiable {
    let id: String
    let title: String
    let lead: String
    let imageUrl: URL?
    let isPremium: Bool
    let url: String
    let category: Category
    let publishedAt: Date
}

struct NewsPage: Codable, Equatable {
    let items: [Teaser]
    let page: Int
    let hasMore: Bool
}

struct CategoryList: Codable, Equatable {
    let items: [Category]
}
