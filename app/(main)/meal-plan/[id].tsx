// app/(main)/meal-plan/[id].tsx
import { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { mealPlanService } from '../../../services/mealPlanService';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, LAYOUT, SHADOWS } from '../../../constants/theme';
import Button from '../../../components/ui/Button';

export default function MealPlanDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [plan, setPlan] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadPlan();
    }
  }, [id]);

  const loadPlan = async () => {
    try {
      setLoading(true);
      const response = await mealPlanService.getMealPlanById(id as string);
      setPlan(response.data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load meal plan');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Plan',
      'Are you sure you want to delete this meal plan?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              await mealPlanService.deleteMealPlan(id as string);
              router.replace('/(main)/meal-plans');
            } catch (error) {
              Alert.alert('Error', 'Failed to delete meal plan');
            }
          }
        },
      ]
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.title} numberOfLines={1}>{plan?.name}</Text>
        <TouchableOpacity onPress={handleDelete} style={styles.iconButton}>
          <Ionicons name="trash-outline" size={24} color={COLORS.error} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.infoSection}>
          <Text style={styles.dateRange}>
            {new Date(plan.startDate).toLocaleDateString()} - {new Date(plan.endDate).toLocaleDateString()}
          </Text>
          {plan.notes && (
            <Text style={styles.notes}>{plan.notes}</Text>
          )}
        </View>

        <View style={styles.mealsHeader}>
          <Text style={styles.mealsTitle}>Plan Schedule</Text>
          <Button 
            title="Add Meal" 
            onPress={() => Alert.alert('Add Meal', 'Select a recipe from the Home screen and use the "Add to Plan" button coming in next update!')}
            variant="secondary"
            style={styles.smallAddButton}
            textStyle={{ fontSize: 12 }}
          />
        </View>

        {plan.meals && plan.meals.length > 0 ? (
          plan.meals.map((day: any, index: number) => (
            <View key={index} style={styles.dayContainer}>
              <View style={styles.dayHeader}>
                <Text style={styles.dayTitle}>{formatDate(day.day)}</Text>
              </View>
              {day.items && day.items.length > 0 ? (
                day.items.map((item: any, itemIndex: number) => (
                  <TouchableOpacity 
                    key={itemIndex} 
                    style={styles.mealItem}
                    onPress={() => router.push(`/(main)/recipe/${item.recipe._id}`)}
                  >
                    <View style={styles.mealTypeBadge}>
                      <Text style={styles.mealTypeText}>{item.mealType}</Text>
                    </View>
                    <View style={styles.mealInfo}>
                      <Text style={styles.recipeName}>{item.recipe.name}</Text>
                      <Text style={styles.servingsText}>{item.servings} servings</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color={COLORS.placeholder} />
                  </TouchableOpacity>
                ))
              ) : (
                <View style={styles.noDayMeals}>
                  <Text style={styles.noDayMealsText}>No meals planned for this day</Text>
                </View>
              )}
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
             <Ionicons name="restaurant-outline" size={48} color={COLORS.placeholder} />
             <Text style={styles.emptyStateText}>Your plan schedule is empty</Text>
          </View>
        )}
      </ScrollView>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.l,
    paddingVertical: SPACING.m,
    backgroundColor: COLORS.surface,
  },
  iconButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    flex: 1,
    fontSize: FONT_SIZE.l,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
    marginHorizontal: SPACING.s,
  },
  scrollContent: {
    paddingBottom: SPACING.xxl,
  },
  infoSection: {
    backgroundColor: COLORS.surface,
    padding: SPACING.l,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  dateRange: {
    fontSize: FONT_SIZE.m,
    color: COLORS.primary,
    fontWeight: '600',
    marginBottom: SPACING.s,
  },
  notes: {
    fontSize: FONT_SIZE.s,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
    lineHeight: 20,
  },
  mealsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.l,
    paddingTop: SPACING.l,
    paddingBottom: SPACING.m,
  },
  mealsTitle: {
    fontSize: FONT_SIZE.l,
    fontWeight: '700',
    color: COLORS.text,
  },
  smallAddButton: {
    height: 32,
    paddingHorizontal: SPACING.m,
  },
  dayContainer: {
    marginHorizontal: SPACING.l,
    marginBottom: SPACING.l,
    backgroundColor: COLORS.surface,
    borderRadius: LAYOUT.radius,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dayHeader: {
    backgroundColor: COLORS.primary + '10',
    paddingVertical: SPACING.s,
    paddingHorizontal: SPACING.m,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  dayTitle: {
    fontSize: FONT_SIZE.s,
    fontWeight: '700',
    color: COLORS.primary,
    textTransform: 'uppercase',
  },
  mealItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.m,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  mealTypeBadge: {
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.s,
    paddingVertical: 4,
    borderRadius: 4,
    minWidth: 70,
    alignItems: 'center',
    marginRight: SPACING.m,
  },
  mealTypeText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  mealInfo: {
    flex: 1,
  },
  recipeName: {
    fontSize: FONT_SIZE.m,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 2,
  },
  servingsText: {
    fontSize: FONT_SIZE.s,
    color: COLORS.textSecondary,
  },
  noDayMeals: {
    padding: SPACING.m,
    alignItems: 'center',
  },
  noDayMealsText: {
    fontSize: FONT_SIZE.s,
    color: COLORS.placeholder,
    fontStyle: 'italic',
  },
  emptyState: {
    alignItems: 'center',
    padding: SPACING.xxl,
    marginTop: SPACING.l,
  },
  emptyStateText: {
    marginTop: SPACING.m,
    color: COLORS.placeholder,
    fontSize: FONT_SIZE.m,
  }
});
