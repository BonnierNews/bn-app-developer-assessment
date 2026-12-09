import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, AppState, FlatList, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Category, Teaser } from '../api/newsApi';
import { API_BASE_URL } from '../config';
import { strings } from '../strings';
import { isOpenableArticleUrl } from './articleLinks';
import { formatPublishedTime } from './publishedTime';
import { TeaserCard } from './TeaserCard';
import { useNews } from './useNews';

export function NewsScreen() {
  const { state, selectedCategory, reload, refresh, selectCategory } = useNews();
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/categories`)
      .then((response) => response.json())
      .then((json) => setCategories(json.items));
  }, []);

  useEffect(() => {
    AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') refresh();
    });
  }, [refresh]);

  const openArticle = useCallback((teaser: Teaser) => {
    if (isOpenableArticleUrl(teaser.url)) Linking.openURL(teaser.url);
  }, []);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <Text style={styles.header} accessibilityRole="header">
        {strings.newsTitle}
      </Text>
      {state.status === 'loading' && <ActivityIndicator style={styles.centered} size="large" />}
      {state.status === 'error' && (
        <View style={styles.centered}>
          <Text style={styles.message}>{strings.errorMessage}</Text>
          <Pressable accessibilityRole="button" onPress={reload} style={styles.button}>
            <Text style={styles.buttonText}>{strings.retry}</Text>
          </Pressable>
        </View>
      )}
      {state.status === 'content' && (
        <FlatList
          data={state.teasers}
          keyExtractor={(teaser) => teaser.id}
          renderItem={({ item }) => (
            <TeaserCard
              teaser={item}
              publishedLabel={formatPublishedTime(item.publishedAt, new Date())}
              onPress={openArticle}
            />
          )}
          contentContainerStyle={styles.list}
          refreshing={state.isRefreshing}
          onRefresh={refresh}
          ListHeaderComponent={
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={categories}
              keyExtractor={(category) => category.slug}
              renderItem={({ item }) => (
                <Chip
                  label={item.name}
                  selected={selectedCategory.current === item.slug}
                  onPress={() => selectCategory(item.slug)}
                />
              )}
              ListHeaderComponent={
                <Chip
                  label={strings.allCategories}
                  selected={selectedCategory.current === undefined}
                  onPress={() => selectCategory(undefined)}
                />
              }
              contentContainerStyle={styles.chips}
            />
          }
          ListEmptyComponent={<Text style={styles.message}>{strings.emptyMessage}</Text>}
        />
      )}
    </SafeAreaView>
  );
}

type ChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

function Chip({ label, selected, onPress }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff' },
  header: { fontSize: 28, fontWeight: '800', paddingHorizontal: 16, paddingVertical: 12 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  message: { fontSize: 16, textAlign: 'center', color: '#333' },
  button: { backgroundColor: '#0a58ca', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 },
  buttonText: { color: '#fff', fontWeight: '600' },
  list: { padding: 16, gap: 16 },
  chips: { gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16, backgroundColor: '#f2f2f5' },
  chipSelected: { backgroundColor: '#0a58ca' },
  chipText: { fontSize: 14, fontWeight: '600', color: '#333' },
  chipTextSelected: { color: '#fff' },
});
