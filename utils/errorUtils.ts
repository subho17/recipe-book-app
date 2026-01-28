// utils/errorUtils.ts
import { Alert } from 'react-native';

/**
 * Parses error from API response and returns a user-friendly message or structured errors
 */
export const parseError = (error: any) => {
  const response = error.response;
  
  if (!response) {
    return 'Check your internet connection and try again.';
  }

  const { status, data } = response;
  
  if (status === 400 && data.errors) {
    // Return structured errors for field-specific display
    return data.errors;
  }

  return data.message || 'Something went wrong. Please try again.';
};

/**
 * Common alert for errors that are not handled by field-specific logic
 */
export const showAlertError = (error: any, title = 'Error') => {
  const message = parseError(error);
  
  if (typeof message === 'object') {
    // If it's structured errors, join them for a simple Alert
    const errorStrings = Object.values(message).join('\n');
    Alert.alert(title, errorStrings);
  } else {
    Alert.alert(title, message);
  }
};
