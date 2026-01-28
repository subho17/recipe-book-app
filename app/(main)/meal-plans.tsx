// app/(main)/meal-plans.tsx
import { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { mealPlanService } from '../../services/mealPlanService';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, LAYOUT, SHADOWS } from '../../constants/theme';
import Button from '../../components/ui/Button';

export default function MealPlansScreen() {
  const router = useRouter();
  const [mealPlans, setMealPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadMealPlans();
  }, []);

  const loadMealPlans = async () => {
    try {
      const response = await mealPlanService.getMealPlans();
      // Backend returns { success: true, data: [...] }
      setMealPlans(response.data || []);
    } catch (error) {
      // Alert.alert('Error', 'Failed to load meal plans');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadMealPlans();
    setRefreshing(false);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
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
        <View>
          <Text style={styles.title}>Meal Plans</Text>
          <Text style={styles.subtitle}>Organize your healthy week</Text>
        </View>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => router.push('/(main)/create-meal-plan')}
        >
          <Ionicons name="add" size={24} color={COLORS.surface} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
      >
        {mealPlans.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconContainer}>
               <Ionicons name="calendar-outline" size={64} color={COLORS.primary} />
            </View>
            <Text style={styles.emptyTitle}>No meal plans yet</Text>
            <Text style={styles.emptyText}>
              Plan your meals for the week to stay on track with your goals.
            </Text>
            <Button
              title="Create First Plan"
              onPress={() => router.push('/(main)/create-meal-plan')}
              style={{ minWidth: 200, marginTop: SPACING.l }}
            />
          </View>
        ) : (
          <View style={styles.listContainer}>
            {mealPlans.map((plan) => (
              <TouchableOpacity
                key={plan._id}
                style={styles.planCard}
                onPress={() => router.push(`/(main)/meal-plan/${plan._id}`)}
                activeOpacity={0.8}
              >
                <View style={styles.planInfo}>
                  <Text style={styles.planName}>{plan.name}</Text>
                  <Text style={styles.planDates}>
                    {formatDate(plan.startDate)} - {formatDate(plan.endDate)}
                  </Text>
                  {plan.notes && (
                    <Text style={styles.planNotes} numberOfLines={1}>
                      {plan.notes}
                    </Text>
                  )}
                </View>
                <View style={styles.planBadge}>
                  <Text style={styles.planCount}>
                    {plan.meals?.reduce((acc: number, day: any) => acc + (day.items?.length || 0), 0) || 0}
                  </Text>
                  <Text style={styles.planCountLabel}>Meals</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={COLORS.placeholder} />
              </TouchableOpacity>
            ))}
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
    paddingHorizontal: SPACING.l,
    paddingTop: SPACING.l,
    paddingBottom: SPACING.m,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: '700',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: FONT_SIZE.m,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  addButton: {
    backgroundColor: COLORS.primary,
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.small,
  },
  scrollContent: {
    paddingBottom: SPACING.xl,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xxl,
    paddingHorizontal: SPACING.xl,
    marginTop: SPACING.xl,
  },
  emptyIconContainer: {
    marginBottom: SPACING.m,
    opacity: 0.3,
  },
  emptyTitle: {
    fontSize: FONT_SIZE.l,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.s,
  },
  emptyText: {
    fontSize: FONT_SIZE.m,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  listContainer: {
    paddingHorizontal: SPACING.l,
    marginTop: SPACING.m,
  },
  planCard: {
    backgroundColor: COLORS.surface,
    borderRadius: LAYOUT.radius,
    padding: SPACING.l,
    marginBottom: SPACING.m,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.small,
  },
  planInfo: {
    flex: 1,
  },
  planName: {
    fontSize: FONT_SIZE.l,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  planDates: {
    fontSize: FONT_SIZE.s,
    color: COLORS.primary,
    fontWeight: '600',
    marginBottom: 4,
  },
  planNotes: {
    fontSize: FONT_SIZE.s,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
  },
  planBadge: {
    alignItems: 'center',
    marginRight: SPACING.m,
    paddingHorizontal: SPACING.m,
    borderLeftWidth: 1,
    borderLeftColor: COLORS.border,
  },
  planCount: {
    fontSize: FONT_SIZE.l,
    fontWeight: '700',
    color: COLORS.text,
  },
  planCountLabel: {
    fontSize: 10,
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
  },
});
