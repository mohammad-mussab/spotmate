import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, Image } from 'react-native';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Tabs, useRouter } from 'expo-router';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { theme, spacing, radius, fontSize } from '@/constants/Colors';

function NotificationBell({ color = theme.text }: { color?: string }) {
  const router = useRouter();
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchUnreadCount = useCallback(async () => {
    if (!user?.id) return;

    const { count } = await supabase
      .from('notifications')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('is_read', false);

    setUnreadCount(count || 0);
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id) return;

    // Fetch initial count
    fetchUnreadCount();

    // Subscribe to new notifications with unique channel name
    const subscription = supabase
      .channel(`notifications-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          fetchUnreadCount();
        }
      )
      .subscribe();

    // Also poll every 10 seconds as backup
    const interval = setInterval(fetchUnreadCount, 10000);

    return () => {
      subscription.unsubscribe();
      clearInterval(interval);
    };
  }, [user?.id, fetchUnreadCount]);

  return (
    <TouchableOpacity
      style={styles.bellContainer}
      onPress={() => router.push('/notifications')}
      activeOpacity={0.7}
    >
      <FontAwesome name="bell-o" size={22} color={color} />
      {unreadCount > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

// Custom header for Home screen with profile image and greeting
function HomeHeader() {
  const router = useRouter();
  const { profile } = useAuth();

  return (
    <View style={styles.homeHeader}>
      <View style={styles.homeHeaderLeft}>
        <TouchableOpacity onPress={() => router.push('/(tabs)/profile')} activeOpacity={0.8}>
          <Image
            source={
              profile?.photo_url
                ? { uri: profile.photo_url, cache: 'reload' }
                : require('@/assets/images/icon.png')
            }
            style={styles.homeHeaderAvatar}
          />
        </TouchableOpacity>
        <View style={styles.homeHeaderText}>
          <Text style={styles.homeHeaderGreeting}>Hi Welcome 👋</Text>
          <Text style={styles.homeHeaderName}>{profile?.name || 'User'}</Text>
        </View>
      </View>
      <NotificationBell color={theme.text} />
    </View>
  );
}

// Custom floating tab bar component
function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const { user } = useAuth();
  const [chatUnreadCount, setChatUnreadCount] = useState(0);

  // Fetch unread chat count
  const fetchUnreadChats = useCallback(async () => {
    if (!user?.id) return;
    try {
      const { data: conversations } = await supabase
        .from('conversations')
        .select('id, user1_id, user2_id')
        .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`);

      if (!conversations || conversations.length === 0) {
        setChatUnreadCount(0);
        return;
      }

      let unread = 0;
      for (const convo of conversations) {
        const otherUserId = convo.user1_id === user.id ? convo.user2_id : convo.user1_id;
        const { data: lastMessage } = await supabase
          .from('messages')
          .select('sender_id')
          .eq('conversation_id', convo.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .single();

        if (lastMessage && lastMessage.sender_id === otherUserId) {
          unread++;
        }
      }
      setChatUnreadCount(unread);
    } catch (error) {
      console.error('Error fetching unread chats:', error);
    }
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id) return;
    fetchUnreadChats();
    const interval = setInterval(fetchUnreadChats, 15000);
    return () => clearInterval(interval);
  }, [user?.id, fetchUnreadChats]);

  // Get icon for each tab
  const getTabIcon = (routeName: string, isFocused: boolean) => {
    const color = isFocused ? theme.primary : theme.textMuted;
    switch (routeName) {
      case 'index':
        return <FontAwesome name="home" size={20} color={color} />;
      case 'chats':
        return (
          <View>
            <FontAwesome name="comments" size={20} color={color} />
            {chatUnreadCount > 0 && (
              <View style={styles.floatingBadge}>
                <Text style={styles.floatingBadgeText}>
                  {chatUnreadCount > 9 ? '9+' : chatUnreadCount}
                </Text>
              </View>
            )}
          </View>
        );
      case 'book':
        return <FontAwesome name="calendar" size={20} color={color} />;
      case 'profile':
        return <FontAwesome name="user" size={20} color={color} />;
      default:
        return <FontAwesome name="circle" size={20} color={color} />;
    }
  };

  // Define tab order: Home, Chats | + | Book, Profile
  const leftTabs = ['index', 'chats'];
  const rightTabs = ['book', 'profile'];

  const postRoute = state.routes.find((route) => route.name === 'post');
  const postIndex = state.routes.findIndex((route) => route.name === 'post');

  const renderTabButton = (routeName: string) => {
    const route = state.routes.find((r) => r.name === routeName);
    if (!route) return null;

    const actualIndex = state.routes.findIndex((r) => r.name === routeName);
    const { options } = descriptors[route.key];
    const isFocused = state.index === actualIndex;

    const onPress = () => {
      const event = navigation.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });

      if (!isFocused && !event.defaultPrevented) {
        navigation.navigate(routeName);
      }
    };

    return (
      <TouchableOpacity
        key={route.key}
        accessibilityRole="button"
        accessibilityState={isFocused ? { selected: true } : {}}
        accessibilityLabel={options.tabBarAccessibilityLabel}
        onPress={onPress}
        style={[
          styles.tabButton,
          isFocused && styles.tabButtonActive,
        ]}
        activeOpacity={0.7}
      >
        {getTabIcon(routeName, isFocused)}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.tabBarContainer}>
      {/* Left tabs: Home, Chats */}
      {leftTabs.map((name) => renderTabButton(name))}

      {/* Center FAB button for Post */}
      {postRoute && (
        <TouchableOpacity
          key={postRoute.key}
          accessibilityRole="button"
          accessibilityState={state.index === postIndex ? { selected: true } : {}}
          onPress={() => navigation.navigate('post')}
          style={styles.fabButton}
          activeOpacity={0.8}
        >
          <FontAwesome name="plus" size={26} color={theme.textOnPrimary} />
        </TouchableOpacity>
      )}

      {/* Right tabs: Book, Profile */}
      {rightTabs.map((name) => renderTabButton(name))}
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.surface,
        },
        headerTintColor: theme.text,
        headerTitleStyle: { fontWeight: 'bold' },
        headerRight: () => <NotificationBell />,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          header: () => <HomeHeader />,
        }}
      />
      <Tabs.Screen
        name="chats"
        options={{
          title: 'Chats',
        }}
      />
      <Tabs.Screen
        name="post"
        options={{
          title: 'Post',
        }}
      />
      <Tabs.Screen
        name="book"
        options={{
          title: 'Book',
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
        }}
      />
      {/* Hide the old "two" tab */}
      <Tabs.Screen name="two" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bellContainer: {
    padding: 8,
    position: 'relative',
  },
  // Home header styles
  homeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.background,
    paddingHorizontal: spacing.lg,
    paddingTop: Platform.OS === 'ios' ? 60 : 44,
    paddingBottom: spacing.md,
  },
  homeHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  homeHeaderAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.border,
  },
  homeHeaderText: {
    marginLeft: spacing.sm,
  },
  homeHeaderGreeting: {
    fontSize: fontSize.xs,
    color: theme.textSecondary,
  },
  homeHeaderName: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: theme.text,
  },
  badge: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: theme.error,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: theme.text,
    fontSize: 10,
    fontWeight: 'bold',
  },
  tabIconContainer: {
    position: 'relative',
  },
  tabBadge: {
    position: 'absolute',
    top: -5,
    right: -10,
    backgroundColor: theme.error,
    borderRadius: 10,
    minWidth: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 3,
  },
  tabBadgeText: {
    color: theme.text,
    fontSize: 9,
    fontWeight: 'bold',
  },
  // Custom floating tab bar styles
  tabBarContainer: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 30 : 16,
    left: 20,
    right: 20,
    flexDirection: 'row',
    backgroundColor: '#2d2d2d',
    borderRadius: 35,
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#3d3d3d',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 16,
      },
      android: {
        elevation: 16,
      },
    }),
  },
  tabButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#3a3a3a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabButtonActive: {
    borderWidth: 2,
    borderColor: theme.primary,
  },
  fabButton: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: theme.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -20,
    ...Platform.select({
      ios: {
        shadowColor: theme.primary,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.5,
        shadowRadius: 12,
      },
      android: {
        elevation: 10,
      },
    }),
  },
  floatingBadge: {
    position: 'absolute',
    top: -6,
    right: -8,
    backgroundColor: theme.error,
    borderRadius: 10,
    minWidth: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 3,
  },
  floatingBadgeText: {
    color: theme.text,
    fontSize: 9,
    fontWeight: 'bold',
  },
});
