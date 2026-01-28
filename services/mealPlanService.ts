// services/mealPlanService.ts
import api from './api';

export const mealPlanService = {
  // Get all meal plans
  getMealPlans: async (params?: { page?: number; limit?: number }) => {
    const response = await api.get('/meal-plans', { params });
    return response.data;
  },

  // Get single meal plan
  getMealPlanById: async (id: string) => {
    const response = await api.get(`/meal-plans/${id}`);
    return response.data;
  },

  // Create meal plan
  createMealPlan: async (data: any) => {
    const response = await api.post('/meal-plans', data);
    return response.data;
  },

  // Update meal plan
  updateMealPlan: async (id: string, data: any) => {
    const response = await api.put(`/meal-plans/${id}`, data);
    return response.data;
  },

  // Delete meal plan
  deleteMealPlan: async (id: string) => {
    const response = await api.delete(`/meal-plans/${id}`);
    return response.data;
  },

  // Add recipe to meal plan
  addRecipeToMealPlan: async (mealPlanId: string, data: {
    recipeId: string;
    day: string; // ISO date string
    mealType: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';
    servings: number;
  }) => {
    const response = await api.post(`/meal-plans/${mealPlanId}/recipes`, data);
    return response.data;
  },

  // Remove recipe from meal plan
  removeRecipeFromMealPlan: async (mealPlanId: string, mealId: string) => {
    const response = await api.delete(`/meal-plans/${mealPlanId}/recipes/${mealId}`);
    return response.data;
  }
};
