import Foundation
import Testing
@testable import BNNews

struct NewsDecodingTests {
    @Test func decodesAPIResponseIncludingFractionalSecondsAndNullImage() throws {
        let json = """
        {"items":[{"id":"art-001","title":"T","lead":"L","imageUrl":null,"isPremium":true,
        "url":"https://www.example.com/1","category":{"slug":"sport","name":"Sport"},
        "publishedAt":"2026-11-17T11:56:00.000Z"}],"page":1,"pageSize":10,"totalItems":1,"hasMore":false}
        """
        let page = try JSONDecoder.newsAPI.decode(NewsPage.self, from: Data(json.utf8))

        #expect(page.items.first?.imageUrl == nil)
        #expect(page.items.first?.publishedAt == date("2026-11-17T11:56:00Z"))
        #expect(page.hasMore == false)
    }
}
