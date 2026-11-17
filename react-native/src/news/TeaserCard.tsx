import { memo } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import type { Teaser } from '../api/newsApi';
import { strings } from '../strings';
import type { PublishedLabel } from './publishedTime';

type Props = {
  teaser: Teaser;
  publishedLabel: PublishedLabel;
  onPress: (teaser: Teaser) => void;
};

export const TeaserCard = memo(function TeaserCard({ teaser, publishedLabel, onPress }: Props) {
  return (
    <Pressable accessibilityRole="link" onPress={() => onPress(teaser)} style={styles.card}>
      {teaser.imageUrl ? (
        <Image source={{ uri: teaser.imageUrl }} style={styles.image} accessibilityIgnoresInvertColors />
      ) : null}
      <View style={styles.body}>
        <View style={styles.meta}>
          <Text style={styles.category}>{teaser.category.name.toUpperCase()}</Text>
          {teaser.isPremium ? <Text style={styles.badge}>{strings.premiumBadge}</Text> : null}
        </View>
        <Text style={styles.title}>{teaser.title}</Text>
        <Text style={styles.lead} numberOfLines={2}>
          {teaser.lead}
        </Text>
        <Text style={styles.published}>{labelText(publishedLabel)}</Text>
      </View>
    </Pressable>
  );
});

function labelText(label: PublishedLabel): string {
  switch (label.kind) {
    case 'today':
      return strings.publishedToday(label.time);
    case 'yesterday':
      return strings.publishedYesterday(label.time);
    case 'date':
      return label.text;
  }
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#f2f2f5', borderRadius: 12, overflow: 'hidden' },
  image: { width: '100%', aspectRatio: 16 / 9 },
  body: { padding: 16, gap: 6 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  category: { fontSize: 12, fontWeight: '600', color: '#0a58ca' },
  badge: {
    fontSize: 11,
    fontWeight: '700',
    backgroundColor: '#ffe58f',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: 'hidden',
  },
  title: { fontSize: 20, fontWeight: '700', color: '#111' },
  lead: { fontSize: 15, color: '#333' },
  published: { fontSize: 12, color: '#666' },
});
