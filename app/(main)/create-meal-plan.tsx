// app/(main)/create-meal-plan.tsx
import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { mealPlanService } from '../../services/mealPlanService';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, LAYOUT, SHADOWS } from '../../constants/theme';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { showAlertError } from '../../utils/errorUtils';

export default function CreateMealPlanScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    notes: '',
  });

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      Alert.alert('Error', 'Please enter a name for your meal plan');
      return;
    }

    setLoading(true);
    try {
      const response = await mealPlanService.createMealPlan({
        ...formData,
        isActive: true,
      });
      Alert.alert('Success', 'Meal plan created successfully!', [
        { text: 'OK', onPress: () => router.replace(`/(main)/meal-plan/${response.data._id}`) }
      ]);
    } catch (error) {
      showAlertError(error, 'Failed to create meal plan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.title}>New Meal Plan</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView 
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
        >
          <View style={styles.section}>
            <Input
              label="Plan Name"
              placeholder="e.g. Weekly Healthy Eating"
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              editable={!loading}
            />

            <View style={styles.row}>
                <View style={styles.halfWidth}>
                    <Input
                        label="Start Date"
                        placeholder="YYYY-MM-DD"
                        value={formData.startDate}
                        onChangeText={(text) => setFormData({ ...formData, startDate: text })}
                        editable={!loading}
                    />
                </View>
                <View style={styles.halfWidth}>
                    <Input
                        label="End Date"
                        placeholder="YYYY-MM-DD"
                        value={formData.endDate}
                        onChangeText={(text) => setFormData({ ...formData, endDate: text })}
                        editable={!loading}
                    />
                </View>
            </View>

            <Input
              label="Notes (Optional)"
              placeholder="e.g. Focus on high protein"
              value={formData.notes}
              onChangeText={(text) => setFormData({ ...formData, notes: text })}
              multiline
              numberOfLines={3}
              editable={!loading}
            />
          </View>

          <View style={styles.infoBox}>
            <Ionicons name="information-circle-outline" size={20} color={COLORS.primary} />
            <Text style={styles.infoText}>
              After creating the plan, you can add specific recipes for each day of the week.
            </Text>
          </View>

          <View style={styles.footer}>
            <Button
              title={loading ? "Creating..." : "Create Meal Plan"}
              onPress={handleSubmit}
              loading={loading}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.l,
    paddingVertical: SPACING.m,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  title: {
    fontSize: FONT_SIZE.l,
    fontWeight: '700',
    color: COLORS.text,
  },
  scrollContent: {
    padding: SPACING.l,
  },
  section: {
    backgroundColor: COLORS.surface,
    borderRadius: LAYOUT.radius,
    padding: SPACING.l,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.small,
  },
  row: {
    flexDirection: 'row',
    gap: SPACING.m,
  },
  halfWidth: {
    flex: 1,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary + '10',
    padding: SPACING.m,
    borderRadius: LAYOUT.radius,
    marginTop: SPACING.l,
    alignItems: 'center',
  },
  infoText: {
    flex: 1,
    fontSize: FONT_SIZE.s,
    color: COLORS.primary,
    marginLeft: SPACING.s,
    lineHeight: 18,
  },
  footer: {
    marginTop: SPACING.xl,
    marginBottom: SPACING.xxl,
  },
});
