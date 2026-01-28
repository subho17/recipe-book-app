import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Image,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { recipeService } from '../../services/recipeService';
import { authService } from '../../services/authService';
import RecipeCard from '../../components/RecipeCard';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, LAYOUT, SHADOWS } from '../../constants/theme';

const CATEGORIES = [
  { name: 'Breakfast', icon: 'cafe-outline' },
  { name: 'Lunch', icon: 'restaurant-outline' },
  { name: 'Dinner', icon: 'moon-outline' },
  { name: 'Salad', icon: 'leaf-outline' },
  { name: 'Soup', icon: 'bowl-outline' },
  { name: 'Tea/Coffee', icon: 'cup-outline' },
  { name: 'Juice', icon: 'wine-outline' },
  { name: 'Vegetarian', icon: 'heart-outline' },
  { name: 'Non-Veg', icon: 'fish-outline' },
];

export default function HomeScreen() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [recipes, setRecipes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      const [userData, recipesData] = await Promise.all([
        authService.getCurrentUser(),
        recipeService.getAllRecipes({ limit: 10 }),
      ]);
      setUser(userData.data);
      setRecipes(recipesData.data.recipes);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadInitialData();
    setRefreshing(false);
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
           <Text style={styles.headerTitle}>Recipes</Text>
           <TouchableOpacity onPress={() => router.push('/(main)/profile')}>
             <Image
               source={{ uri: user?.image || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&auto=format&fit=crop' }}
               style={styles.avatar}
             />
           </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color={COLORS.placeholder} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search recipes..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Categories Grid */}
        <View style={styles.categoriesGrid}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity 
              key={cat.name} 
              style={[
                styles.categoryItem,
                selectedCategory === cat.name && styles.categoryItemActive
              ]}
              onPress={() => setSelectedCategory(cat.name === selectedCategory ? null : cat.name)}
            >
              <View style={styles.categoryIconContainer}>
                <Ionicons name={cat.icon as any} size={24} color={selectedCategory === cat.name ? COLORS.primary : COLORS.text} />
              </View>
              <Text style={[styles.categoryName, selectedCategory === cat.name && styles.categoryNameActive]}>
                {cat.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Feed */}
        <View style={styles.feed}>
          <Text style={styles.sectionTitle}>
            {selectedCategory ? `${selectedCategory} Recipes` : 'For You'}
          </Text>
          {recipes.map((recipe) => (
            <RecipeCard key={recipe._id} recipe={recipe} />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.white,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.l,
    paddingVertical: SPACING.m,
  },
  headerTitle: {
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.bold as any,
    color: COLORS.text,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.inputBackground,
    marginHorizontal: SPACING.l,
    paddingHorizontal: SPACING.m,
    height: 50,
    borderRadius: 25,
    marginBottom: SPACING.l,
  },
  searchInput: {
    flex: 1,
    marginLeft: SPACING.s,
    fontSize: FONT_SIZE.m,
    color: COLORS.text,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SPACING.l,
    justifyContent: 'space-between',
    marginBottom: SPACING.l,
  },
  categoryItem: {
    width: '30%',
    alignItems: 'center',
    marginBottom: SPACING.m,
    padding: SPACING.s,
    borderRadius: LAYOUT.radius,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  categoryItemActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.orangeLight,
  },
  categoryIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  categoryName: {
    fontSize: 10,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  categoryNameActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  feed: {
    paddingHorizontal: SPACING.l,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.l,
    fontWeight: FONT_WEIGHT.bold as any,
    color: COLORS.text,
    marginBottom: SPACING.m,
  },
});