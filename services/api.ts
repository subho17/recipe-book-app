import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../config/api';
import { Alert } from 'react-native';
import { router } from 'expo-router';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add token
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('userToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// RESPONSE INTERCEPTOR - Global Error Handling
api.interceptors.response.use(
  (response) => {
    // Log successful responses in development if needed
    return response;
  },
  async (error) => {
    const { response, request, config } = error;

    // Log error for debugging
    console.log('API Error:', {
      url: config?.url,
      status: response?.status,
      data: response?.data,
    });

    if (response) {
      // Handle different status codes
      switch (response.status) {
        case 401:
          // Unauthorized - Session expired
          await AsyncStorage.removeItem('userToken');
          Alert.alert(
            'Session Expired',
            'Your session has expired. Please log in again.',
            [{ text: 'OK', onPress: () => router.replace('/(auth)/login') }]
          );
          break;

        case 403:
          // Forbidden
          Alert.alert('Access Denied', 'You do not have permission to perform this action.');
          break;

        case 429:
          // Rate Limited
          const retryAfter = response.data?.retryAfter;
          const minutes = retryAfter ? Math.ceil(retryAfter / 60) : 'a few';
          Alert.alert(
            'Slow Down ⏱️',
            `Too many requests. Please try again in ${minutes} minutes.`
          );
          break;

        case 500:
          // Server Error
          Alert.alert('Server Error', 'Something went wrong on our end. Please try again later.');
          break;

        default:
          // Other error status codes are handled by the calling component
          break;
      }
    } else if (request) {
      // Network Error - No response received
      Alert.alert(
        'Network Error',
        'Please check your internet connection and try again.'
      );
    }

    return Promise.reject(error);
  }
);

export default api;