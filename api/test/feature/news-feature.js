import request from "supertest";

import { app } from "../../app.js";

Feature("news api", () => {
  Scenario("Fetching the first page of news", () => {
    let response;
    When("requesting /api/news", async () => {
      response = await request(app).get("/api/news?pageSize=5");
    });

    Then("five teasers are returned with paging metadata", () => {
      expect(response.statusCode).to.equal(200);
      expect(response.body).to.include({ page: 1, pageSize: 5, totalItems: 30, hasMore: true });
      expect(response.body.items).to.have.length(5);
      expect(response.body.items[0]).to.have.all.keys(
        "id", "title", "lead", "imageUrl", "isPremium", "url", "category", "publishedAt"
      );
    });
  });

  Scenario("Fetching news with an invalid query", () => {
    let response;
    When("requesting a page that is not a number", async () => {
      response = await request(app).get("/api/news?page=first");
    });

    Then("a 400 with an error message is returned", () => {
      expect(response.statusCode).to.equal(400);
      expect(response.body.error).to.equal("page must be a positive integer");
    });
  });

  Scenario("Fetching categories", () => {
    let response;
    When("requesting /api/categories", async () => {
      response = await request(app).get("/api/categories");
    });

    Then("all categories are returned", () => {
      expect(response.statusCode).to.equal(200);
      expect(response.body.items.map((category) => category.slug)).to.deep.equal([
        "sverige", "varlden", "ekonomi", "sport", "kultur",
      ]);
    });
  });
});
