// config/api.ts
export const API_BASE_URL = 'http://10.104.109.194:5001/api';

export const API_ENDPOINTS = {
  // Auth
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  ME: '/auth/me',

  // Recipes
  RECIPES: '/recipes',
  RECIPE_BY_ID: (id: string) => `/recipes/${id}`,
  CUISINES: '/recipes/cuisines',
  SEARCH: '/recipes/search',

  // User
  FAVORITES: '/users/favorites',
  ADD_FAVORITE: (id: string) => `/users/favorites/${id}`,
  REMOVE_FAVORITE: (id: string) => `/users/favorites/${id}`,

  // Meal Plans
  MEAL_PLANS: '/meal-plans',
};