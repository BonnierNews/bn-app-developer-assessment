import Foundation

enum ArticleLinks {
    static func openableURL(from string: String) -> URL? {
        guard let url = URL(string: string),
              url.scheme == "https",
              let host = url.host(), !host.isEmpty else { return nil }
        return url
    }
}
