import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { MenuItem } from '../types/models';

type Props = {
  items: MenuItem[];
  onOrder: (item: MenuItem) => void;
};

export default function FeaturedMenu({ items, onOrder }: Props) {
  const { width: screenWidth, height } = useWindowDimensions();
  const { left, right } = useSafeAreaInsets();
  const width = screenWidth - left - right;
  const [page, setPage] = useState(0);
  const featured = items.filter(item => item.image).slice(0, 4);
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
        <View key={item.id} style={[styles.slide, { width, minHeight: Math.max(420, height * 0.73) }]}>
          <Image source={item.image} style={styles.photo} />
          <LinearGradient
            colors={['#ffffff75', 'transparent', 'transparent', '#F6F3EF', '#F6F3EF']}
            locations={[0, 0.16, 0.42, height < 740 ? 0.55 : 0.65, 1]}
            style={StyleSheet.absoluteFill}
          />
          <Text style={styles.title} accessibilityRole="header">{item.name}</Text>
          <Text style={styles.description}>{item.description}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Order ${item.name} for R${item.price}`}
            onPress={() => onOrder(item)}
            style={({ pressed }) => [styles.button, pressed && { opacity: 0.7 }]}
          >
            <Text style={styles.action}>Order Now</Text>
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
  slide: { backgroundColor: '#F6F3EF', justifyContent: 'flex-end', padding: 18, paddingTop: 195 },
  photo: { position: 'absolute', top: 0, width: '100%', height: '74%', left: 0 },
  title: { fontSize: 36, fontWeight: '900', letterSpacing: -1.5, color: '#090909' },
  description: { fontSize: 14, lineHeight: 19, color: '#252525', marginTop: 6 },
  button: { backgroundColor: '#080808', borderRadius: 28, alignSelf: 'flex-start', marginTop: 19, paddingHorizontal: 40, paddingVertical: 14 },
  action: { fontSize: 15, fontWeight: '600', color: 'white' },
  dots: { flexDirection: 'row', gap: 5, marginTop: 13 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#C6C4C1' },
  active: { width: 14, backgroundColor: '#111' },
});
