import Testing
@testable import BNNews

@MainActor
struct NewsViewModelTests {
    @Test func loadShowsFirstPage() async {
        let api = FakeNewsAPI(responses: [.success(makePage("a", "b"))])
        let viewModel = NewsViewModel(api: api)

        await viewModel.load()

        #expect(viewModel.state == .content(makePage("a", "b").items))
        #expect(api.requests == [.init(page: 1, pageSize: NewsViewModel.pageSize, category: nil)])
    }

    @Test func failedLoadShowsErrorAndRetryRecovers() async {
        let api = FakeNewsAPI(responses: [.failure(TestError()), .success(makePage("a"))])
        let viewModel = NewsViewModel(api: api)

        await viewModel.load()
        #expect(viewModel.state == .error)

        await viewModel.load()
        #expect(viewModel.state == .content(makePage("a").items))
    }

    @Test func refreshReplacesContent() async {
        let api = FakeNewsAPI(responses: [.success(makePage("a")), .success(makePage("b", "a"))])
        let viewModel = NewsViewModel(api: api)
        await viewModel.load()

        await viewModel.refresh()

        #expect(viewModel.state == .content(makePage("b", "a").items))
    }

    @Test func failedRefreshKeepsContent() async {
        let api = FakeNewsAPI(responses: [.success(makePage("a")), .failure(TestError())])
        let viewModel = NewsViewModel(api: api)
        await viewModel.load()

        await viewModel.refresh()

        #expect(viewModel.state == .content(makePage("a").items))
    }

    @Test func refreshDoesNothingWithoutContent() async {
        let api = FakeNewsAPI(responses: [.failure(TestError())])
        let viewModel = NewsViewModel(api: api)
        await viewModel.load()

        await viewModel.refresh()

        #expect(viewModel.state == .error)
        #expect(api.requests.count == 1)
    }
}
