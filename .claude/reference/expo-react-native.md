# Expo & React Native Best Practices Reference

Guide for building React Native apps with Expo. Written for developers new to mobile development.

---

## Project Structure

```
app/                      # Screens (Expo Router)
├── (auth)/               # Auth group
│   ├── _layout.tsx       # Layout for auth
│   ├── signin.tsx
│   └── signup.tsx
├── (tabs)/               # Main app tabs
│   ├── _layout.tsx       # Tab bar config
│   ├── index.tsx         # Home tab
│   └── profile.tsx       # Profile tab
└── _layout.tsx           # Root layout

components/               # Reusable UI
contexts/                 # React contexts
lib/                      # Utilities
types/                    # TypeScript types
constants/                # Theme, colors
```

---

## Basic Component Structure

```tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme, spacing } from '@/constants/Colors';

interface CardProps {
  title: string;
  subtitle?: string;
}

export function Card({ title, subtitle }: CardProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.surface,
    borderRadius: 12,
    padding: spacing.md,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.text,
  },
  subtitle: {
    fontSize: 14,
    color: theme.textSecondary,
    marginTop: spacing.xs,
  },
});
```

---

## Screen Component Pattern

```tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';

export default function ProfileScreen() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      // ... fetch data
    } catch (err) {
      setError('Failed to load');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Content */}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  error: { color: 'red' },
});
```

---

## Navigation with Expo Router

### File-Based Routing

```
app/
├── index.tsx          → /
├── about.tsx          → /about
├── users/
│   ├── index.tsx      → /users
│   └── [id].tsx       → /users/123
```

### Navigation Functions

```tsx
import { useRouter, useLocalSearchParams } from 'expo-router';

function MyScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();

  // Navigate
  router.push('/profile');
  
  // Navigate with params
  router.push(`/chat/${chatId}`);
  
  // Replace (no back)
  router.replace('/');
  
  // Go back
  router.back();
}
```

### Tab Layout

```tsx
// app/(tabs)/_layout.tsx
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function TabLayout() {
  return (
    <Tabs>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
```

---

## State Management

### useState

```tsx
const [count, setCount] = useState(0);
const [form, setForm] = useState({ name: '', email: '' });

// Update object
setForm(prev => ({ ...prev, name: 'Ali' }));
```

### Context API

```tsx
// contexts/AuthContext.tsx
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  
  return (
    <AuthContext.Provider value={{ user, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be within AuthProvider');
  return context;
}
```

---

## useEffect Patterns

```tsx
// Run once on mount
useEffect(() => {
  loadData();
}, []);

// Run when dependency changes
useEffect(() => {
  fetchUser(userId);
}, [userId]);

// CRITICAL: Cleanup subscriptions
useEffect(() => {
  const subscription = subscribe();
  
  return () => {
    subscription.unsubscribe(); // CLEANUP!
  };
}, []);
```

---

## FlatList for Long Lists

```tsx
<FlatList
  data={items}
  keyExtractor={(item) => item.id}  // REQUIRED
  renderItem={({ item }) => <ItemCard item={item} />}
  ListEmptyComponent={<Text>No items</Text>}
  refreshing={isRefreshing}
  onRefresh={handleRefresh}
  onEndReached={loadMore}
/>
```

---

## Common Mistakes to Avoid

| Mistake | Correct |
|---------|---------|
| No useEffect cleanup | Always return cleanup function |
| Missing keyExtractor | Always provide unique key |
| Using ScrollView for long lists | Use FlatList |
| Missing error handling | Always handle errors |
| Infinite useEffect loops | Check dependency array |

---

## Essential Imports

```tsx
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  FlatList,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
```
