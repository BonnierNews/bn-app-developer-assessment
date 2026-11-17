import { listNews, ValidationError } from "../../../lib/news/news-service.js";

const now = new Date("2026-11-17T12:00:00.000Z");

describe("news-service listNews", () => {
  it("returns the newest articles first with publishedAt derived from now", () => {
    const { items } = listNews({}, now);
    expect(items[0].publishedAt).to.equal("2026-11-17T11:56:00.000Z");
    const timestamps = items.map((item) => item.publishedAt);
    expect(timestamps).to.deep.equal([ ...timestamps ].sort().reverse());
  });

  it("pages through all articles without gaps or duplicates", () => {
    const first = listNews({ pageSize: "12" }, now);
    const second = listNews({ page: "2", pageSize: "12" }, now);
    const third = listNews({ page: "3", pageSize: "12" }, now);

    expect(first.hasMore).to.equal(true);
    expect(second.hasMore).to.equal(true);
    expect(third.hasMore).to.equal(false);
    expect(third.items).to.have.length(first.totalItems - 24);

    const ids = [ ...first.items, ...second.items, ...third.items ].map((item) => item.id);
    expect(new Set(ids).size).to.equal(first.totalItems);
  });

  it("returns an empty page past the end", () => {
    const result = listNews({ page: "100" }, now);
    expect(result.items).to.deep.equal([]);
    expect(result.hasMore).to.equal(false);
  });

  it("filters on category and resolves the category name", () => {
    const { items, totalItems } = listNews({ category: "varlden", pageSize: "50" }, now);
    expect(totalItems).to.equal(items.length);
    expect(items.every((item) => item.category.slug === "varlden" && item.category.name === "Världen")).to.equal(true);
  });

  [
    [ { page: "0" }, "page must be a positive integer" ],
    [ { page: "1.5" }, "page must be a positive integer" ],
    [ { pageSize: "abc" }, "pageSize must be a positive integer" ],
    [ { pageSize: "51" }, "pageSize must be at most 50" ],
    [ { category: "okand" }, "Unknown category: okand" ],
  ].forEach(([ query, message ]) => {
    it(`rejects ${JSON.stringify(query)}`, () => {
      expect(() => listNews(query, now)).to.throw(ValidationError, message);
    });
  });
});
