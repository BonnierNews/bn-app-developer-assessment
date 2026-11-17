import { API_BASE_URL } from '../config';

export type Category = {
  slug: string;
  name: string;
};

export type Teaser = {
  id: string;
  title: string;
  lead: string;
  imageUrl: string | null;
  isPremium: boolean;
  url: string;
  category: Category;
  publishedAt: string;
};

export type NewsPage = {
  items: Teaser[];
  page: number;
  pageSize: number;
  totalItems: number;
  hasMore: boolean;
};

type NewsQuery = {
  page: number;
  pageSize: number;
  category?: string;
};

export async function fetchNews({ page, pageSize, category }: NewsQuery, signal?: AbortSignal): Promise<NewsPage> {
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
  if (category) params.set('category', category);
  return get<NewsPage>(`/api/news?${params}`, signal);
}

export async function fetchCategories(signal?: AbortSignal): Promise<Category[]> {
  const { items } = await get<{ items: Category[] }>('/api/categories', signal);
  return items;
}

async function get<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, { signal });
  if (!response.ok) throw new Error(`Unexpected HTTP ${response.status} for ${path}`);
  return response.json() as Promise<T>;
}
