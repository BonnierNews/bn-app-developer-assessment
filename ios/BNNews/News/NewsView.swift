import SwiftUI

struct NewsView: View {
    @StateObject var viewModel: NewsViewModel
    @Environment(\.openURL) private var openURL
    @State private var categories: [Category] = []
    private let formatter = PublishedTimeFormatter()

    var body: some View {
        NavigationStack {
            content
                .navigationTitle("news.title")
        }
        .task { await viewModel.load() }
        .onAppear {
            Task {
                categories = (try? await HTTPNewsAPI(baseURL: AppConfig.apiBaseURL).fetchCategories()) ?? []
            }
        }
    }

    @ViewBuilder
    private var content: some View {
        switch viewModel.state {
        case .error:
            ContentUnavailableView {
                Text("error.message")
            } actions: {
                Button("retry") {
                    Task { await viewModel.load() }
                }
                .buttonStyle(.borderedProminent)
            }
        default:
            ScrollView {
                VStack(spacing: 16) {
                    CategoryChips(categories: categories) { slug in
                        Task { await viewModel.selectCategory(slug) }
                    }
                    list
                }
                .padding(16)
            }
            .refreshable { await viewModel.refresh() }
        }
    }

    @ViewBuilder
    private var list: some View {
        switch viewModel.state {
        case .content(let teasers) where teasers.isEmpty:
            ContentUnavailableView("empty.message", systemImage: "newspaper")
        case .content(let teasers):
            ForEach(teasers.indices, id: \.self) { index in
                let teaser = teasers[index]
                Button {
                    if let url = ArticleLinks.openableURL(from: teaser.url) { openURL(url) }
                } label: {
                    TeaserRow(teaser: teaser, publishedLabel: formatter.label(for: teaser.publishedAt))
                }
                .buttonStyle(.plain)
            }
        default:
            ProgressView()
                .padding(.top, 32)
        }
    }
}
