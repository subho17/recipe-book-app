// components/RecipeCard.tsx
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, LAYOUT, SHADOWS } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';

interface RecipeCardProps {
  recipe: {
    _id: string;
    name: string;
    image: string;
    rating: number;
    chef?: string;
  };
  onPress?: () => void;
}

export default function RecipeCard({ recipe, onPress }: RecipeCardProps) {
  const router = useRouter();

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      router.push(`/(main)/recipe/${recipe._id}`);
    }
  };

  return (
    <TouchableOpacity 
      style={styles.card} 
      onPress={handlePress} 
      activeOpacity={0.9}
    >
      <Image source={{ uri: recipe.image }} style={styles.image} resizeMode="cover" />
      
      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={1}>
          {recipe.name}
        </Text>
        
        <View style={styles.footer}>
          <View style={styles.ratingContainer}>
             <Ionicons name="star" size={14} color={COLORS.warning} />
             <Text style={styles.ratingText}>{recipe.rating.toFixed(1)}</Text>
          </View>
          <Text style={styles.chefName}>{recipe.chef || 'FoodPlus Chef'}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: LAYOUT.radius,
    marginBottom: SPACING.l,
    width: '100%',
  },
  image: {
    width: '100%',
    height: 180,
    borderRadius: LAYOUT.radius,
    backgroundColor: COLORS.inputBackground,
  },
  content: {
    paddingVertical: SPACING.s,
  },
  name: {
    fontSize: FONT_SIZE.m,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: FONT_SIZE.s,
    color: COLORS.textSecondary,
  },
  chefName: {
    fontSize: FONT_SIZE.s,
    color: COLORS.textSecondary,
    opacity: 0.7,
  },
});