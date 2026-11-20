import SwiftUI

struct NewsView: View {
    @StateObject var viewModel: NewsViewModel
    @Environment(\.openURL) private var openURL
    private let formatter = PublishedTimeFormatter()

    var body: some View {
        NavigationStack {
            content
                .navigationTitle("news.title")
        }
        .task { await viewModel.load() }
    }

    @ViewBuilder
    private var content: some View {
        switch viewModel.state {
        case .loading:
            ProgressView()
        case .error:
            ContentUnavailableView {
                Text("error.message")
            } actions: {
                Button("retry") {
                    Task { await viewModel.load() }
                }
                .buttonStyle(.borderedProminent)
            }
        case .content(let teasers) where teasers.isEmpty:
            ContentUnavailableView("empty.message", systemImage: "newspaper")
        case .content(let teasers):
            ScrollView {
                LazyVStack(spacing: 16) {
                    ForEach(teasers) { teaser in
                        Button {
                            if let url = ArticleLinks.openableURL(from: teaser.url) { openURL(url) }
                        } label: {
                            TeaserRow(teaser: teaser, publishedLabel: formatter.label(for: teaser.publishedAt))
                        }
                        .buttonStyle(.plain)
                    }
                }
                .padding(16)
            }
            .refreshable { await viewModel.refresh() }
        }
    }
}
