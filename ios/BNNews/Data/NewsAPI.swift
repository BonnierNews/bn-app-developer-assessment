import Foundation

protocol NewsAPI: Sendable {
    func fetchNews(page: Int, pageSize: Int, category: String?) async throws -> NewsPage
    func fetchCategories() async throws -> [Category]
}

enum NewsAPIError: Error, Equatable {
    case invalidURL
    case httpStatus(Int)
}

struct HTTPNewsAPI: NewsAPI {
    let baseURL: URL
    var session: URLSession = .shared

    func fetchNews(page: Int, pageSize: Int, category: String?) async throws -> NewsPage {
        var queryItems = [
            URLQueryItem(name: "page", value: String(page)),
            URLQueryItem(name: "pageSize", value: String(pageSize)),
        ]
        if let category {
            queryItems.append(URLQueryItem(name: "category", value: category))
        }
        return try await get("api/news", queryItems: queryItems)
    }

    func fetchCategories() async throws -> [Category] {
        let list: CategoryList = try await get("api/categories", queryItems: [])
        return list.items
    }

    private func get<T: Decodable>(_ path: String, queryItems: [URLQueryItem]) async throws -> T {
        guard var components = URLComponents(url: baseURL.appending(path: path), resolvingAgainstBaseURL: false) else {
            throw NewsAPIError.invalidURL
        }
        components.queryItems = queryItems.isEmpty ? nil : queryItems
        guard let url = components.url else { throw NewsAPIError.invalidURL }

        let (data, response) = try await session.data(from: url)
        if let http = response as? HTTPURLResponse, !(200..<300).contains(http.statusCode) {
            throw NewsAPIError.httpStatus(http.statusCode)
        }
        return try JSONDecoder.newsAPI.decode(T.self, from: data)
    }
}

extension JSONDecoder {
    static let newsAPI: JSONDecoder = {
        let decoder = JSONDecoder()
        decoder.dateDecodingStrategy = .custom { decoder in
            let container = try decoder.singleValueContainer()
            let value = try container.decode(String.self)
            let withFractionalSeconds = Date.ISO8601FormatStyle(includingFractionalSeconds: true)
            if let date = try? Date(value, strategy: withFractionalSeconds) { return date }
            if let date = try? Date(value, strategy: .iso8601) { return date }
            throw DecodingError.dataCorruptedError(in: container, debugDescription: "Invalid ISO 8601 date: \(value)")
        }
        return decoder
    }()
}
