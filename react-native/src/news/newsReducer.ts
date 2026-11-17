import type { Teaser } from '../api/newsApi';

export type NewsState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'content'; teasers: Teaser[]; isRefreshing: boolean };

export type NewsAction =
  | { type: 'load' }
  | { type: 'refresh' }
  | { type: 'loaded'; teasers: Teaser[] }
  | { type: 'failed' };

export const initialNewsState: NewsState = { status: 'loading' };

export function newsReducer(state: NewsState, action: NewsAction): NewsState {
  switch (action.type) {
    case 'load':
      return { status: 'loading' };
    case 'refresh':
      return state.status === 'content' ? { ...state, isRefreshing: true } : state;
    case 'loaded':
      return { status: 'content', teasers: action.teasers, isRefreshing: false };
    case 'failed':
      return state.status === 'content' ? { ...state, isRefreshing: false } : { status: 'error' };
  }
}
