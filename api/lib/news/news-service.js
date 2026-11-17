import { readFileSync } from "fs";

const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 50;

const { categories, articles } = JSON.parse(
  readFileSync(new URL("../../data/news.json", import.meta.url), "utf8")
);
const categoriesBySlug = new Map(categories.map((category) => [ category.slug, category ]));

export class ValidationError extends Error {}

export function listCategories() {
  return categories;
}

export function listNews({ category, page, pageSize }, now = new Date()) {
  const pageNumber = parsePositiveInt(page, 1, "page");
  const size = parsePositiveInt(pageSize, DEFAULT_PAGE_SIZE, "pageSize");
  if (size > MAX_PAGE_SIZE) throw new ValidationError(`pageSize must be at most ${MAX_PAGE_SIZE}`);
  if (category !== undefined && !categoriesBySlug.has(category)) {
    throw new ValidationError(`Unknown category: ${category}`);
  }

  const matching = articles
    .filter((article) => category === undefined || article.category === category)
    .sort((a, b) => a.ageMinutes - b.ageMinutes);
  const start = (pageNumber - 1) * size;

  return {
    items: matching.slice(start, start + size).map((article) => toTeaser(article, now)),
    page: pageNumber,
    pageSize: size,
    totalItems: matching.length,
    hasMore: start + size < matching.length,
  };
}

function toTeaser({ ageMinutes, category, ...article }, now) {
  return {
    ...article,
    category: categoriesBySlug.get(category),
    publishedAt: new Date(now.getTime() - ageMinutes * 60_000).toISOString(),
  };
}

function parsePositiveInt(value, fallback, name) {
  if (value === undefined) return fallback;
  if (!/^\d+$/.test(value) || Number(value) < 1) {
    throw new ValidationError(`${name} must be a positive integer`);
  }
  return Number(value);
}
