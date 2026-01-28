// app/(auth)/cuisines.tsx
import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, LAYOUT, SHADOWS } from '../../constants/theme';
import Button from '../../components/ui/Button';

const CUISINES = [
  'Italian', 'Turkish', 'Indian', 'Mexican', 'Chinese', 'American', 'Thai', 'Spanish'
];

export default function CuisinesScreen() {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);

  const toggleSelection = (cuisine: string) => {
    if (selected.includes(cuisine)) {
      setSelected(selected.filter(i => i !== cuisine));
    } else {
      setSelected([...selected, cuisine]);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Let's Get Started!</Text>
        
        <View style={styles.grid}>
          {CUISINES.map((cuisine) => (
            <TouchableOpacity
              key={cuisine}
              style={[
                styles.item,
                selected.includes(cuisine) && styles.selectedItem
              ]}
              onPress={() => toggleSelection(cuisine)}
            >
              <Text style={[
                styles.itemText,
                selected.includes(cuisine) && styles.selectedItemText
              ]}>
                {cuisine}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button 
          title="Continue" 
          onPress={() => router.push('/(auth)/diets')} 
          style={styles.button}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: SPACING.l,
    paddingTop: SPACING.m,
  },
  skipText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.s,
  },
  content: {
    paddingHorizontal: SPACING.l,
    paddingTop: SPACING.xl,
  },
  title: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: FONT_WEIGHT.bold as any,
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.xxl,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: SPACING.m,
  },
  item: {
    width: '45%',
    height: 80,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: LAYOUT.radius,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.white,
  },
  selectedItem: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.orangeLight,
  },
  itemText: {
    fontSize: FONT_SIZE.m,
    color: COLORS.text,
  },
  selectedItemText: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  footer: {
    padding: SPACING.l,
    paddingBottom: SPACING.xl,
  },
  button: {
    height: 56,
    borderRadius: 28,
  },
});
