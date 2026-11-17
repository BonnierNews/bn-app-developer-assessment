import SwiftUI

@main
struct BNNewsApp: App {
    private let api = HTTPNewsAPI(baseURL: AppConfig.apiBaseURL)

    var body: some Scene {
        WindowGroup {
            NewsView(viewModel: NewsViewModel(api: api))
        }
    }
}
