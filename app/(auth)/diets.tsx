// app/(auth)/diets.tsx
import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, LAYOUT, SHADOWS } from '../../constants/theme';
import Button from '../../components/ui/Button';

const DIETS = [
  'Low Salt', 'Dairy Free', 'Flex', 'Low Sugar', 'Good Fats', 'Vegan', 'Oil Free', 'High Protein'
];

export default function DietsScreen() {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);

  const toggleSelection = (diet: string) => {
    if (selected.includes(diet)) {
      setSelected(selected.filter(i => i !== diet));
    } else {
      setSelected([...selected, diet]);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={COLORS.text} style={styles.backIcon} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.replace('/(main)/home')}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Follow Any Diet?</Text>
        
        <View style={styles.grid}>
          {DIETS.map((diet) => (
            <TouchableOpacity
              key={diet}
              style={[
                styles.item,
                selected.includes(diet) && styles.selectedItem
              ]}
              onPress={() => toggleSelection(diet)}
            >
              <Text style={[
                styles.itemText,
                selected.includes(diet) && styles.selectedItemText
              ]}>
                {diet}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button 
          title="Continue" 
          onPress={() => router.replace('/(main)/home')} 
          style={styles.button}
        />
      </View>
    </SafeAreaView>
  );
}

import { Ionicons } from '@expo/vector-icons';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.l,
    paddingTop: SPACING.m,
  },
  backIcon: {
    marginLeft: -10,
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
    width: '30%',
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
    fontSize: FONT_SIZE.xs,
    color: COLORS.text,
    textAlign: 'center',
    paddingHorizontal: 4,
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
