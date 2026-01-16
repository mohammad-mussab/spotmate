import React from 'react';
import { View, Text, StyleSheet, StatusBar } from 'react-native';
import { theme, spacing, fontSize, radius } from '@/constants/Colors';

export default function BookScreen() {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={theme.background} />
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>🏟️</Text>
        </View>
        <Text style={styles.title}>Court Booking</Text>
        <Text style={styles.subtitle}>Coming Soon</Text>
        <Text style={styles.description}>
          Book sports courts and venues directly from the app. Stay tuned for this exciting feature!
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingBottom: 100,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: theme.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: theme.border,
  },
  icon: {
    fontSize: 48,
  },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: '700',
    color: theme.text,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: theme.primary,
    marginBottom: spacing.md,
  },
  description: {
    fontSize: fontSize.md,
    color: theme.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
});
