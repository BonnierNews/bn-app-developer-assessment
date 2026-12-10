import { useCallback, useEffect, useReducer, useRef } from 'react';

import { fetchNews } from '../api/newsApi';
import { initialNewsState, newsReducer } from './newsReducer';

export const PAGE_SIZE = 20;

export function useNews() {
  const [state, dispatch] = useReducer(newsReducer, initialNewsState);
  const controllerRef = useRef<AbortController | null>(null);
  const selectedCategory = useRef<string | undefined>(undefined);

  const fetchFirstPage = useCallback(async () => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    try {
      const page = await fetchNews(
        { page: 1, pageSize: PAGE_SIZE, category: selectedCategory.current },
        controller.signal,
      );
      dispatch({ type: 'loaded', teasers: page.items });
    } catch {
      if (!controller.signal.aborted) dispatch({ type: 'failed' });
    }
  }, []);

  const reload = useCallback(() => {
    dispatch({ type: 'load' });
    fetchFirstPage();
  }, [fetchFirstPage]);

  const refresh = useCallback(() => {
    if (state.status !== 'content') return;
    dispatch({ type: 'refresh' });
    fetchFirstPage();
  }, [state.status, fetchFirstPage]);

  const selectCategory = useCallback(async (category?: string) => {
    selectedCategory.current = category;
    dispatch({ type: 'refresh' });
    try {
      const page = await fetchNews({ page: 1, pageSize: PAGE_SIZE, category });
      dispatch({ type: 'loaded', teasers: page.items });
    } catch {
      dispatch({ type: 'failed' });
    }
  }, []);

  useEffect(() => {
    fetchFirstPage();
    return () => controllerRef.current?.abort();
  }, [fetchFirstPage]);

  return { state, selectedCategory, reload, refresh, selectCategory };
}
