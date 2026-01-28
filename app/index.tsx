import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { View, ActivityIndicator, StyleSheet, Image, Text, ImageBackground, TouchableOpacity } from 'react-native';
import { getToken } from '../utils/storage';
import { COLORS, FONT_SIZE, FONT_WEIGHT, SPACING, LAYOUT } from '../constants/theme';
import Button from '../components/ui/Button';

export default function Index() {
  const router = useRouter();
  const [initializing, setInitializing] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = await getToken();
      if (token) {
        setIsLoggedIn(true);
        router.replace('/(main)/home');
      } else {
        setIsLoggedIn(false);
      }
    } catch (error) {
      setIsLoggedIn(false);
    } finally {
      setInitializing(false);
    }
  };

  if (initializing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ImageBackground 
        source={{ uri: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=1000&auto=format&fit=crop' }} 
        style={styles.background}
      >
        <View style={styles.overlay}>
          <View style={styles.content}>
            <View style={styles.logoContainer}>
              <View style={styles.iconCircle}>
                <Image 
                  source={{ uri: 'https://cdn-icons-png.flaticon.com/512/3565/3565418.png' }} 
                  style={styles.logoIcon}
                />
              </View>
              <Text style={styles.brandName}>FoodPlus</Text>
              <Text style={styles.tagline}>Make it delicious</Text>
            </View>

            <View style={styles.buttonContainer}>
              <Button 
                title="Start Cooking" 
                onPress={() => router.push('/(auth)/register')} 
                style={styles.button}
              />
              
              <TouchableOpacity 
                style={styles.loginLink}
                onPress={() => router.push('/(auth)/login')}
              >
                <Text style={styles.loginText}>
                  Already have an account? <Text style={styles.loginTextBold}>Log In</Text>
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
  },
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  content: {
    padding: SPACING.xl,
    paddingBottom: SPACING.xxl * 2,
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: SPACING.xxl,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.m,
  },
  logoIcon: {
    width: 40,
    height: 40,
    tintColor: COLORS.white,
  },
  brandName: {
    fontSize: FONT_SIZE.xxxl,
    fontWeight: FONT_WEIGHT.bold as any,
    color: COLORS.white,
    letterSpacing: 1,
  },
  tagline: {
    fontSize: FONT_SIZE.m,
    color: COLORS.white,
    opacity: 0.9,
    marginTop: 4,
  },
  buttonContainer: {
    width: '100%',
    gap: SPACING.m,
  },
  button: {
    height: 56,
    borderRadius: 28,
  },
  loginLink: {
    marginTop: SPACING.m,
    alignItems: 'center',
  },
  loginText: {
    color: COLORS.white,
    fontSize: FONT_SIZE.s,
  },
  loginTextBold: {
    fontWeight: '700',
    color: COLORS.primary,
  },
});