import { useCallback } from 'react';
import { ActivityIndicator, FlatList, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Teaser } from '../api/newsApi';
import { strings } from '../strings';
import { isOpenableArticleUrl } from './articleLinks';
import { formatPublishedTime } from './publishedTime';
import { TeaserCard } from './TeaserCard';
import { useNews } from './useNews';

export function NewsScreen() {
  const { state, reload, refresh } = useNews();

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
          ListEmptyComponent={<Text style={styles.message}>{strings.emptyMessage}</Text>}
        />
      )}
    </SafeAreaView>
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
});
