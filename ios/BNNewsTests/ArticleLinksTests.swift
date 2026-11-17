import Testing
@testable import BNNews

struct ArticleLinksTests {
    @Test(arguments: ["https://www.example.com/artikel/1"])
    func httpsURLsAreOpenable(_ string: String) {
        #expect(ArticleLinks.openableURL(from: string) != nil)
    }

    @Test(arguments: ["http://www.example.com/artikel/1", "javascript:alert(1)", "https:///no-host", "not a url", ""])
    func otherURLsAreRejected(_ string: String) {
        #expect(ArticleLinks.openableURL(from: string) == nil)
    }
}
