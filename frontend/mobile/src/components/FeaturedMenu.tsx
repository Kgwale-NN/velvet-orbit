import { displayFont } from '../theme/fonts';
import { colors } from '../theme/colors';
import { useState } from 'react';
import { Image } from 'expo-image';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { photoRatio } from '../utils/photoRatio';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { MenuItem } from '../types/models';

type Props = {
  items: MenuItem[];
  onView: (item: MenuItem) => void;
};

export default function FeaturedMenu({ items, onView }: Props) {
  const { width: screenWidth, height } = useWindowDimensions();
  const { left, right } = useSafeAreaInsets();
  const width = screenWidth - left - right;
  const [page, setPage] = useState(0);
  const available = items.filter(item => item.image);
  const portraits = available.filter(item => photoRatio(item.image) < 1);
  const featured = (portraits.length ? portraits : available).slice(0, 4);
  if (!featured.length) return null;

  return (
    <ScrollView
      horizontal
      pagingEnabled
      showsHorizontalScrollIndicator={false}
      contentOffset={{ x: Math.min(page, featured.length - 1) * width, y: 0 }}
      onMomentumScrollEnd={event => setPage(Math.round(event.nativeEvent.contentOffset.x / width))}
    >
      {featured.map((item, index) => (
        <View
          key={item.id}
          style={[styles.slide, { width, minHeight: Math.max(420, height * 0.73) }]}
        >
          <Image source={item.image} contentFit="cover" contentPosition="center" style={StyleSheet.absoluteFill} />
          <LinearGradient
            pointerEvents="none"
            colors={['#FFFFFF75', '#FFFFFF00', '#FFFFFF00', '#FFFFFFA8', '#FFFFFFB8']}
            locations={[0, 0.16, 0.38, height < 740 ? 0.59 : 0.7, 1]}
            style={StyleSheet.absoluteFill}
          />
          <Text style={styles.title} accessibilityRole="header">{item.name}</Text>
          <Text style={styles.description}>{item.description}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`View item, ${item.name}, R${item.price}`}
            onPress={() => onView(item)}
            style={({ pressed }) => [styles.button, pressed && { opacity: 0.7 }]}
          >
            <Text style={styles.action}>View Item</Text>
          </Pressable>
          <View style={styles.dots} accessibilityLabel={`Dish ${index + 1} of ${featured.length}`}>
            {featured.map(dish => (
              <View key={dish.id} style={[styles.dot, dish.id === item.id && styles.active]} />
            ))}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  slide: { backgroundColor: colors.pink, justifyContent: 'flex-end', padding: 18, paddingTop: 195 },
  title: { fontSize: 36, fontFamily: displayFont, letterSpacing: -1.5, color: '#090909' },
  description: { fontSize: 14, lineHeight: 19, color: '#252525', marginTop: 6 },
  button: { backgroundColor: '#080808', borderRadius: 28, alignSelf: 'flex-start', marginTop: 19, paddingHorizontal: 40, paddingVertical: 14 },
  action: { fontSize: 15, fontWeight: '600', color: 'white' },
  dots: { flexDirection: 'row', gap: 5, marginTop: 13 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#00000042' },
  active: { width: 14, backgroundColor: '#111' },
});
