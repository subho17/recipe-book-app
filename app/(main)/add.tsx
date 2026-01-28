// app/(main)/add.tsx
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { recipeService } from '../../services/recipeService';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, LAYOUT, SHADOWS } from '../../constants/theme';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { showAlertError } from '../../utils/errorUtils';

export default function AddRecipeScreen() {
  const router = useRouter();
  const { edit: editId } = useLocalSearchParams();
  const isEdit = !!editId;
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);
  const [formData, setFormData] = useState({
    name: '',
    cuisine: '',
    difficulty: 'Easy',
    prepTimeMinutes: '',
    cookTimeMinutes: '',
    servings: '',
    caloriesPerServing: '',
    image: '',
    ingredients: [''],
    instructions: [''],
    tags: '',
    mealType: [] as string[],
  });

  useEffect(() => {
    if (isEdit) {
      loadRecipeForEdit();
    }
  }, [editId]);

  const loadRecipeForEdit = async () => {
    try {
      setFetching(true);
      const response = await recipeService.getRecipeById(editId as string);
      const r = response.data;
      setFormData({
        name: r.name,
        cuisine: r.cuisine,
        difficulty: r.difficulty || 'Easy',
        prepTimeMinutes: r.prepTimeMinutes.toString(),
        cookTimeMinutes: r.cookTimeMinutes.toString(),
        servings: r.servings.toString(),
        caloriesPerServing: r.caloriesPerServing?.toString() || '',
        image: r.image || '',
        ingredients: r.ingredients && r.ingredients.length > 0 ? r.ingredients : [''],
        instructions: r.instructions && r.instructions.length > 0 ? r.instructions : [''],
        tags: r.tags ? r.tags.join(', ') : '',
        mealType: r.mealType || [],
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to load recipe details');
      router.back();
    } finally {
      setFetching(false);
    }
  };

  const difficulties = ['Easy', 'Medium', 'Hard'];
  const mealTypes = ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Dessert'];

  const updateField = (field: string, value: any) => {
    setFormData({ ...formData, [field]: value });
  };

  const addIngredient = () => {
    setFormData({
      ...formData,
      ingredients: [...formData.ingredients, ''],
    });
  };

  const updateIngredient = (index: number, value: string) => {
    const newIngredients = [...formData.ingredients];
    newIngredients[index] = value;
    setFormData({ ...formData, ingredients: newIngredients });
  };

  const removeIngredient = (index: number) => {
    if (formData.ingredients.length > 1) {
      const newIngredients = formData.ingredients.filter((_, i) => i !== index);
      setFormData({ ...formData, ingredients: newIngredients });
    }
  };

  const addInstruction = () => {
    setFormData({
      ...formData,
      instructions: [...formData.instructions, ''],
    });
  };

  const updateInstruction = (index: number, value: string) => {
    const newInstructions = [...formData.instructions];
    newInstructions[index] = value;
    setFormData({ ...formData, instructions: newInstructions });
  };

  const removeInstruction = (index: number) => {
    if (formData.instructions.length > 1) {
      const newInstructions = formData.instructions.filter((_, i) => i !== index);
      setFormData({ ...formData, instructions: newInstructions });
    }
  };

  const toggleMealType = (type: string) => {
    const newMealType = formData.mealType.includes(type)
      ? formData.mealType.filter((t) => t !== type)
      : [...formData.mealType, type];
    setFormData({ ...formData, mealType: newMealType });
  };

  const handleSubmit = async () => {
    // Validation
    if (!formData.name.trim()) return Alert.alert('Error', 'Please enter recipe name');
    if (!formData.cuisine.trim()) return Alert.alert('Error', 'Please enter cuisine');
    if (!formData.prepTimeMinutes || !formData.cookTimeMinutes) return Alert.alert('Error', 'Please enter prep and cook time');
    if (!formData.servings) return Alert.alert('Error', 'Please enter servings');
    if (formData.ingredients.filter((i) => i.trim()).length === 0) return Alert.alert('Error', 'Please add at least one ingredient');
    if (formData.instructions.filter((i) => i.trim()).length === 0) return Alert.alert('Error', 'Please add at least one instruction');
    if (formData.mealType.length === 0) return Alert.alert('Error', 'Please select at least one meal type');

    // NEW VALIDATION FOR NEGATIVE NUMBERS
    const prepTime = parseInt(formData.prepTimeMinutes);
    const cookTime = parseInt(formData.cookTimeMinutes);
    const servings = parseInt(formData.servings);
    const calories = parseInt(formData.caloriesPerServing || '0');

    if (isNaN(prepTime) || prepTime < 0) {
      Alert.alert('Validation Error', 'Prep time must be a positive number');
      return;
    }

    if (isNaN(cookTime) || cookTime < 0) {
      Alert.alert('Validation Error', 'Cook time must be a positive number');
      return;
    }

    if (isNaN(servings) || servings < 1) {
      Alert.alert('Validation Error', 'Servings must be at least 1');
      return;
    }

    if (calories < 0) {
      Alert.alert('Validation Error', 'Calories cannot be negative');
      return;
    }

    setLoading(true);
    try {
      const recipeData = {
        name: formData.name.trim(),
        cuisine: formData.cuisine.trim(),
        difficulty: formData.difficulty,
        prepTimeMinutes: parseInt(formData.prepTimeMinutes),
        cookTimeMinutes: parseInt(formData.cookTimeMinutes),
        servings: parseInt(formData.servings),
        caloriesPerServing: formData.caloriesPerServing ? parseInt(formData.caloriesPerServing) : undefined,
        image: formData.image.trim() || 'https://via.placeholder.com/400',
        ingredients: formData.ingredients.filter((i) => i.trim()),
        instructions: formData.instructions.filter((i) => i.trim()),
        tags: formData.tags.split(',').map((t) => t.trim()).filter((t) => t),
        mealType: formData.mealType,
      };

      if (isEdit) {
        await recipeService.updateRecipe(editId as string, recipeData);
        Alert.alert('Success', 'Recipe updated successfully!', [
          { text: 'OK', onPress: () => router.back() },
        ]);
      } else {
        await recipeService.createRecipe(recipeData);
        Alert.alert('Success', 'Recipe created successfully!', [
          { text: 'OK', onPress: () => router.back() },
        ]);
      }
    } catch (error: any) {
      showAlertError(error, `Failed to ${isEdit ? 'update' : 'create'} recipe`);
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={{ marginTop: 10, color: COLORS.textSecondary }}>Loading recipe details...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
      >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{isEdit ? 'Edit Recipe' : 'New Recipe'}</Text>
        {/* Placeholder for symmetry */}
        <View style={{ width: 50 }} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Basic Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Basic Info</Text>

          <Input
            label="Recipe Name"
            placeholder="e.g. Spaghetti Carbonara"
            value={formData.name}
            onChangeText={(val) => updateField('name', val)}
            editable={!loading}
          />

          <Input
            label="Cuisine"
            placeholder="e.g. Italian"
            value={formData.cuisine}
            onChangeText={(val) => updateField('cuisine', val)}
            editable={!loading}
          />

          <Input
            label="Image URL"
            placeholder="https://example.com/image.jpg"
            value={formData.image}
            onChangeText={(val) => updateField('image', val)}
            editable={!loading}
          />

          <Text style={styles.label}>Difficulty</Text>
          <View style={styles.chipContainer}>
            {difficulties.map((diff) => (
              <TouchableOpacity
                key={diff}
                style={[
                  styles.chip,
                  formData.difficulty === diff && styles.chipActive,
                ]}
                onPress={() => updateField('difficulty', diff)}
                disabled={loading}
              >
                <Text style={[
                  styles.chipText,
                  formData.difficulty === diff && styles.chipTextActive,
                ]}>
                  {diff}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Details</Text>

          <View style={styles.row}>
            <View style={styles.halfWidth}>
              <Input
                label="Prep Time (min)"
                placeholder="30"
                keyboardType="numeric"
                value={formData.prepTimeMinutes}
                onChangeText={(val) => updateField('prepTimeMinutes', val)}
                editable={!loading}
                maxLength={4}
              />
            </View>
            <View style={styles.halfWidth}>
              <Input
                label="Cook Time (min)"
                placeholder="45"
                keyboardType="numeric"
                value={formData.cookTimeMinutes}
                onChangeText={(val) => updateField('cookTimeMinutes', val)}
                editable={!loading}
                maxLength={4}
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.halfWidth}>
              <Input
                label="Servings"
                placeholder="4"
                keyboardType="numeric"
                value={formData.servings}
                onChangeText={(val) => updateField('servings', val)}
                editable={!loading}
                maxLength={3}
              />
            </View>
            <View style={styles.halfWidth}>
              <Input
                label="Calories/Serving"
                placeholder="250"
                keyboardType="numeric"
                value={formData.caloriesPerServing}
                onChangeText={(val) => updateField('caloriesPerServing', val)}
                editable={!loading}
                maxLength={5}
              />
            </View>
          </View>
        </View>

        {/* Meal Types */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Meal Type</Text>
          <View style={styles.chipContainer}>
            {mealTypes.map((type) => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.chip,
                  formData.mealType.includes(type) && styles.chipActive,
                ]}
                onPress={() => toggleMealType(type)}
                disabled={loading}
              >
                <Text style={[
                  styles.chipText,
                  formData.mealType.includes(type) && styles.chipTextActive,
                ]}>
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Ingredients */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Ingredients</Text>
            <TouchableOpacity onPress={addIngredient} disabled={loading} style={styles.iconButtonSmall}>
               <Ionicons name="add" size={20} color={COLORS.primary} />
            </TouchableOpacity>
          </View>

          {formData.ingredients.map((ingredient, index) => (
            <View key={index} style={styles.dynamicRow}>
              <View style={{ flex: 1 }}>
                  <Input
                    placeholder={`Ingredient ${index + 1}`}
                    value={ingredient}
                    onChangeText={(val) => updateIngredient(index, val)}
                    editable={!loading}
                    style={{ marginBottom: 0 }}
                  />
              </View>
              {formData.ingredients.length > 1 && (
                <TouchableOpacity
                  onPress={() => removeIngredient(index)}
                  style={styles.removeButton}
                  disabled={loading}
                >
                  <Ionicons name="trash-outline" size={20} color={COLORS.error} />
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>

        {/* Instructions */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Instructions</Text>
            <TouchableOpacity onPress={addInstruction} disabled={loading} style={styles.iconButtonSmall}>
                <Ionicons name="add" size={20} color={COLORS.primary} />
            </TouchableOpacity>
          </View>

          {formData.instructions.map((instruction, index) => (
            <View key={index} style={styles.dynamicRow}>
              <View style={styles.stepNumber}>
                 <Text style={styles.stepNumberText}>{index + 1}</Text>
              </View>
              <View style={{ flex: 1 }}>
                  <Input
                    placeholder={`Step ${index + 1}`}
                    value={instruction}
                    onChangeText={(val) => updateInstruction(index, val)}
                    multiline
                    numberOfLines={3}
                    style={{ minHeight: 80, marginBottom: 0, textAlignVertical: 'top' }}
                    editable={!loading}
                  />
              </View>
              {formData.instructions.length > 1 && (
                <TouchableOpacity
                  onPress={() => removeInstruction(index)}
                  style={styles.removeButton}
                  disabled={loading}
                >
                   <Ionicons name="trash-outline" size={20} color={COLORS.error} />
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>

        {/* Tags */}
        <View style={styles.section}>
          <Input
            label="Tags (comma separated)"
            placeholder="italian, pasta, quick, easy"
            value={formData.tags}
            onChangeText={(val) => updateField('tags', val)}
            editable={!loading}
          />
        </View>

        <Button 
            title={loading ? "Saving..." : (isEdit ? "Update Recipe" : "Create Recipe")} 
            onPress={handleSubmit} 
            loading={loading}
            style={{ marginHorizontal: SPACING.l, marginBottom: SPACING.xl }}
        />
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
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.l,
    paddingTop: SPACING.xxl,
    paddingBottom: SPACING.m,
  },
  headerTitle: {
    fontSize: FONT_SIZE.l,
    fontWeight: '700',
    color: COLORS.text,
  },
  cancelText: {
    fontSize: FONT_SIZE.m,
    color: COLORS.textSecondary,
  },
  saveText: {
    fontSize: FONT_SIZE.m,
    color: COLORS.primary,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  section: {
    paddingHorizontal: SPACING.l,
    marginBottom: SPACING.l,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.s,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.l,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.m,
  },
  label: {
    fontSize: FONT_SIZE.s,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  row: {
    flexDirection: 'row',
    gap: SPACING.m,
  },
  halfWidth: {
    flex: 1,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.s,
    marginTop: SPACING.xs,
  },
  chip: {
    paddingHorizontal: SPACING.m,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  chipActive: {
    backgroundColor: COLORS.primary + '15', // 15% opacity
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: FONT_SIZE.s,
    color: COLORS.text,
    fontWeight: '500',
  },
  chipTextActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  dynamicRow: {
    flexDirection: 'row',
    alignItems: 'center', // Align to top for multiline
    marginBottom: SPACING.s,
  },
  removeButton: {
    padding: SPACING.s,
    marginLeft: SPACING.xs,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconButtonSmall: {
      width: 30,
      height: 30,
      borderRadius: 15,
      backgroundColor: COLORS.primary + '15',
      alignItems: 'center',
      justifyContent: 'center'
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.text,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.s,
  },
  stepNumberText: {
    color: COLORS.surface,
    fontWeight: '700',
    fontSize: FONT_SIZE.xs,
  },
});