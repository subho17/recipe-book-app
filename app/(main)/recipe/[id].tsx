// app/(main)/recipe/[id].tsx
import { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  StatusBar,
  Modal,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { recipeService } from '../../../services/recipeService';
import { userService } from '../../../services/userService';
import { mealPlanService } from '../../../services/mealPlanService';
import api from '../../../services/api';
import { getToken } from '../../../utils/storage';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, LAYOUT, SHADOWS } from '../../../constants/theme';
import Button from '../../../components/ui/Button';

export default function RecipeDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [recipe, setRecipe] = useState<any>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);
  const [checkingFavorite, setCheckingFavorite] = useState(true);
  
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [mealPlans, setMealPlans] = useState<any[]>([]);
  const [plansLoading, setPlansLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [addingToPlan, setAddingToPlan] = useState(false);
  const [planMealType, setPlanMealType] = useState<'Breakfast' | 'Lunch' | 'Dinner' | 'Snack'>('Lunch');

  useEffect(() => {
    if (id) {
      loadRecipe();
      checkIfFavorited();
    }
  }, [id]);

  const checkIfFavorited = async () => {
    setCheckingFavorite(true);
    try {
      const token = await getToken();
      if (!token) {
        setCheckingFavorite(false);
        return;
      }

      // Get user's favorites
      const response = await api.get('/users/favorites?limit=100');
      if (response.data.success) {
        const favorites = response.data.data.recipes;
        const isInFavorites = favorites.some(
          (fav: any) => fav._id === id
        );
        setIsFavorite(isInFavorites);
      }
    } catch (error) {
      console.log('Error checking favorites:', error);
    } finally {
      setCheckingFavorite(false);
    }
  };

  const loadRecipe = async () => {
    try {
      const recipeRes = await recipeService.getRecipeById(id as string);
      const recipeData = recipeRes.data;
      setRecipe(recipeData);

      // Fetch user profile to check favorites and owner status
      const userRes = await userService.getProfile();
      const userData = userRes.data;
      setCurrentUser(userData);

      if (userData && userData.favoriteRecipes) {
        // Check if current recipe is in favorites
        // favoriteRecipes can be an array of IDs or objects depending on the response
        const isFav = userData.favoriteRecipes.some((fav: any) => 
          (typeof fav === 'string' ? fav : fav._id) === id
        );
        setIsFavorite(isFav);
      }
    } catch (error) {
      console.error('Error loading recipe detail:', error);
      Alert.alert('Error', 'Failed to load recipe');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleFavorite = async () => {
    if (favoriteLoading) return;

    setFavoriteLoading(true);
    try {
      if (isFavorite) {
        await userService.removeFromFavorites(id as string);
        setIsFavorite(false);
      } else {
        await userService.addToFavorites(id as string);
        setIsFavorite(true);
      }
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.response?.data?.message || 'Failed to update favorites'
      );
    } finally {
      setFavoriteLoading(false);
    }
  };

  const openPlanModal = async () => {
    setShowPlanModal(true);
    setPlansLoading(true);
    try {
      const response = await mealPlanService.getMealPlans();
      setMealPlans(response.data || []);
    } catch (error) {
      console.log('Error loading plans:', error);
    } finally {
      setPlansLoading(false);
    }
  };

  const handleAddToPlan = async (planId: string) => {
    setAddingToPlan(true);
    try {
      // For simplicity, we add to the first day of the plan
      const plan = mealPlans.find(p => p._id === planId);
      const day = plan.startDate; 
      
      await mealPlanService.addRecipeToMealPlan(planId, {
        recipeId: id as string,
        day,
        mealType: planMealType,
        servings: recipe.servings || 2
      });
      
      Alert.alert('Success', `Added to ${plan.name}!`);
      setShowPlanModal(false);
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to add to meal plan');
    } finally {
      setAddingToPlan(false);
    }
  };

  const handleDelete = async () => {
    Alert.alert(
      'Delete Recipe',
      'Are you sure you want to delete this recipe? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              await recipeService.deleteRecipe(id as string);
              Alert.alert('Success', 'Recipe deleted successfully');
              router.back();
            } catch (error: any) {
              Alert.alert('Error', error.response?.data?.message || 'Failed to delete recipe');
            }
          }
        },
      ]
    );
  };

  const isOwner = recipe?.userId?._id === currentUser?.id || recipe?.userId === currentUser?.id;

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!recipe) {
    return null;
  }

  const totalTime = recipe.prepTimeMinutes + recipe.cookTimeMinutes;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header Actions */}
      <View style={styles.headerActions}>
        <TouchableOpacity style={styles.iconButton} onPress={() => router.back()} activeOpacity={0.8}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        
        <View style={styles.rightActions}>
          {isOwner && (
            <>
              <TouchableOpacity 
                style={[styles.iconButton, { marginRight: 10 }]} 
                onPress={() => router.push(`/(main)/add?edit=${id}`)}
                activeOpacity={0.8}
              >
                <Ionicons name="create-outline" size={22} color={COLORS.text} />
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.iconButton, { marginRight: 10 }]} 
                onPress={handleDelete}
                activeOpacity={0.8}
              >
                <Ionicons name="trash-outline" size={22} color={COLORS.error} />
              </TouchableOpacity>
            </>
          )}

          <TouchableOpacity 
            style={styles.iconButton} 
            onPress={handleFavorite}
            disabled={favoriteLoading || checkingFavorite}
            activeOpacity={0.8}
          >
            {favoriteLoading || checkingFavorite ? (
              <ActivityIndicator size="small" color={COLORS.primary} />
            ) : (
              <Ionicons 
                name={isFavorite ? 'heart' : 'heart-outline'} 
                size={24} 
                color={isFavorite ? COLORS.error : COLORS.text} 
              />
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Recipe Image */}
        <View style={styles.imageContainer}>
             <Image source={{ uri: recipe.image }} style={styles.image} resizeMode="cover" />
             <View style={styles.imageOverlay} />
        </View>

        {/* Content */}
        <View style={styles.contentContainer}>
          <View style={styles.headerContent}>
             <Text style={styles.title}>{recipe.name}</Text>
             
             {/* Author */}
            <View style={styles.authorContainer}>
                <Image
                source={{ uri: recipe.userId?.image || 'https://via.placeholder.com/40' }}
                style={styles.authorImage}
                />
                <View>
                <Text style={styles.authorName}>
                    {recipe.userId?.firstName} {recipe.userId?.lastName}
                </Text>
                <Text style={styles.authorUsername}>@{recipe.userId?.username}</Text>
                </View>
            </View>
          </View>

          {/* Recipe Stats */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <View style={styles.statIconContainer}>
                <Ionicons name="time-outline" size={20} color={COLORS.primary} />
              </View>
              <Text style={styles.statValue}>{totalTime} min</Text>
              <Text style={styles.statLabel}>Time</Text>
            </View>

            <View style={styles.statDivider} />

            <View style={styles.statItem}>
              <View style={styles.statIconContainer}>
                <Ionicons name="star-outline" size={20} color={COLORS.primary} />
              </View>
              <Text style={styles.statValue}>{recipe.rating?.toFixed(1) || '0.0'}</Text>
              <Text style={styles.statLabel}>Rating</Text>
            </View>

            <View style={styles.statDivider} />

            <View style={styles.statItem}>
              <View style={styles.statIconContainer}>
                <Ionicons name="restaurant-outline" size={20} color={COLORS.primary} />
              </View>
              <Text style={styles.statValue}>{recipe.servings}</Text>
              <Text style={styles.statLabel}>Servings</Text>
            </View>
          </View>

          {/* Tags */}
          <View style={styles.tagsContainer}>
            <View style={styles.tag}>
              <Text style={styles.tagText}>{recipe.cuisine}</Text>
            </View>
            <View style={styles.tag}>
              <Text style={styles.tagText}>{recipe.difficulty}</Text>
            </View>
            {recipe.caloriesPerServing && (
              <View style={styles.tag}>
                <Text style={styles.tagText}>{recipe.caloriesPerServing} cal</Text>
              </View>
            )}
          </View>

          {/* Ingredients */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Ingredients <Text style={styles.itemCount}>({recipe.ingredients.length})</Text></Text>
            <View style={styles.ingredientsList}>
            {recipe.ingredients.map((ingredient: string, index: number) => (
              <View key={index} style={styles.ingredientItem}>
                <View style={styles.bulletPoint} />
                <Text style={styles.ingredientText}>{ingredient}</Text>
              </View>
            ))}
            </View>
          </View>

          {/* Instructions */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Instructions</Text>
            {recipe.instructions.map((instruction: string, index: number) => (
              <View key={index} style={styles.instructionItem}>
                <View style={styles.stepIndicator}>
                  <Text style={styles.stepNumber}>{index + 1}</Text>
                </View>
                <View style={styles.instructionContent}>
                     <Text style={styles.instructionText}>{instruction}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
       <View style={styles.floatingButtonContainer}>
             <Button title="Start Cooking" onPress={() => Alert.alert('Coming Soon', 'Cooking mode is coming soon!')} />
       </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  headerActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: COLORS.background,
    zIndex: 10,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  imageContainer: {
    height: 350,
    width: '100%',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  contentContainer: {
    marginTop: -40,
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: SPACING.l,
    paddingTop: SPACING.xl,
    minHeight: 500,
  },
  headerContent: {
      marginBottom: SPACING.l,
  },
  title: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.m,
  },
  authorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  authorImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: SPACING.s,
    backgroundColor: COLORS.inputBackground,
  },
  authorName: {
    fontSize: FONT_SIZE.m,
    fontWeight: '600',
    color: COLORS.text,
  },
  authorUsername: {
    fontSize: FONT_SIZE.s,
    color: COLORS.textSecondary,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    padding: SPACING.m,
    borderRadius: LAYOUT.radius,
    marginBottom: SPACING.l,
    ...SHADOWS.small,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statIconContainer: {
      marginBottom: 4,
  },
  statValue: {
    fontSize: FONT_SIZE.m,
    fontWeight: '700',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: COLORS.border,
    height: '80%',
    alignSelf: 'center',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.s,
    marginBottom: SPACING.l,
  },
  tag: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.m,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  tagText: {
    fontSize: FONT_SIZE.s,
    color: COLORS.primary,
    fontWeight: '600',
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.l,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.m,
  },
  itemCount: {
      color: COLORS.textSecondary,
      fontSize: FONT_SIZE.m,
      fontWeight: '400',
  },
  ingredientsList: {
      backgroundColor: COLORS.surface,
      borderRadius: LAYOUT.radius,
      padding: SPACING.m,
  },
  ingredientItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.s,
    paddingVertical: 4,
  },
  bulletPoint: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
    marginRight: SPACING.m,
  },
  ingredientText: {
    fontSize: FONT_SIZE.m,
    color: COLORS.text,
    flex: 1,
    lineHeight: 22,
  },
  instructionItem: {
    flexDirection: 'row',
    marginBottom: SPACING.l,
  },
  stepIndicator: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.text,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.m,
    marginTop: 2,
  },
  stepNumber: {
    color: COLORS.surface,
    fontWeight: '700',
    fontSize: FONT_SIZE.s,
  },
  instructionContent: {
      flex: 1,
      backgroundColor: COLORS.surface,
      padding: SPACING.m,
      borderRadius: LAYOUT.radius,
      borderTopLeftRadius: 4,
  },
  instructionText: {
    fontSize: FONT_SIZE.m,
    color: COLORS.text,
    lineHeight: 24,
  },
  floatingButtonContainer: {
      position: 'absolute',
      bottom: 20,
      left: 20,
      right: 20,
  }
});