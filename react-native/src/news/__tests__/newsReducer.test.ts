import type { Teaser } from '../../api/newsApi';
import { initialNewsState, newsReducer, type NewsState } from '../newsReducer';

const teaser = (id: string): Teaser => ({
  id,
  title: `Titel ${id}`,
  lead: `Ingress ${id}`,
  imageUrl: null,
  isPremium: false,
  url: `https://www.example.com/${id}`,
  category: { slug: 'sverige', name: 'Sverige' },
  publishedAt: '2026-11-17T09:00:00.000Z',
});

const content: NewsState = { status: 'content', teasers: [teaser('a')], isRefreshing: false };

describe('newsReducer', () => {
  it('shows content once loaded', () => {
    expect(newsReducer(initialNewsState, { type: 'loaded', teasers: [teaser('a')] })).toEqual(content);
  });

  it('shows an error when the initial load fails', () => {
    expect(newsReducer(initialNewsState, { type: 'failed' })).toEqual({ status: 'error' });
  });

  it('keeps content when a refresh fails', () => {
    const refreshing = newsReducer(content, { type: 'refresh' });
    expect(refreshing).toEqual({ ...content, isRefreshing: true });
    expect(newsReducer(refreshing, { type: 'failed' })).toEqual(content);
  });

  it('ignores refresh when there is no content', () => {
    expect(newsReducer({ status: 'error' }, { type: 'refresh' })).toEqual({ status: 'error' });
  });

  it('replaces content after a refresh', () => {
    const refreshing = newsReducer(content, { type: 'refresh' });
    expect(newsReducer(refreshing, { type: 'loaded', teasers: [teaser('b')] })).toEqual({
      status: 'content',
      teasers: [teaser('b')],
      isRefreshing: false,
    });
  });
});
