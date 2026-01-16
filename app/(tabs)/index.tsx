import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  RefreshControl,
  ActivityIndicator,
  Alert,
  StatusBar,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';

// Enable LayoutAnimation for Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}
import { useRouter } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { ActivityRequest, ACTIVITIES } from '@/types/database';
import { theme, spacing, radius, fontSize } from '@/constants/Colors';

type Filter = {
  activity: string | null;
};

export default function HomeFeedScreen() {
  const router = useRouter();
  const { user, profile } = useAuth();
  const [requests, setRequests] = useState<ActivityRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [filter, setFilter] = useState<Filter>({ activity: null });

  const fetchRequests = async () => {
    if (!profile?.city) {
      setIsLoading(false);
      return;
    }

    try {
      // First, get user's skipped requests
      const { data: skippedData } = await supabase
        .from('skipped_requests')
        .select('request_id')
        .eq('user_id', user?.id);

      const skippedIds = (skippedData || []).map((s) => s.request_id);

      // Fetch activity requests
      let query = supabase
        .from('activity_requests')
        .select(`*, profile:profiles(*)`)
        .eq('status', 'open')
        .neq('user_id', user?.id)
        .gt('expires_at', new Date().toISOString()) // Only show non-expired posts
        .order('created_at', { ascending: false })
        .limit(20); // Fetch more to account for filtering

      if (filter.activity) {
        query = query.eq('activity', filter.activity);
      }

      const { data, error } = await query;
      if (error) throw error;

      // Filter by same city and exclude skipped requests
      const filteredData = (data || []).filter((request: any) => {
        // Exclude skipped requests
        if (skippedIds.includes(request.id)) {
          return false;
        }
        // Same city filter
        if (request.profile?.city !== profile.city) {
          return false;
        }
        return true;
      }).slice(0, 10); // Limit to 10 after filtering

      setRequests(filteredData);
    } catch (error: any) {
      console.error('Error fetching requests:', error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [filter, profile?.city]);

  const onRefresh = useCallback(() => {
    setIsRefreshing(true);
    fetchRequests();
  }, [filter]);

  const handleImIn = async (requestId: string, requestOwnerId: string, activityName: string) => {
    try {
      // Check if already responded
      const { data: existing } = await supabase
        .from('request_responses')
        .select('id')
        .eq('request_id', requestId)
        .eq('responder_id', user?.id)
        .single();

      if (existing) {
        Alert.alert('Already Responded', "You've already responded to this request");
        return;
      }

      // Create response record
      const { error: responseError } = await supabase.from('request_responses').insert({
        request_id: requestId,
        responder_id: user?.id,
        status: 'accepted',
      });

      if (responseError) throw responseError;

      // Check if conversation already exists
      const { data: existingConvo } = await supabase
        .from('conversations')
        .select('id')
        .eq('request_id', requestId)
        .or(`and(user1_id.eq.${user?.id},user2_id.eq.${requestOwnerId}),and(user1_id.eq.${requestOwnerId},user2_id.eq.${user?.id})`)
        .single();

      let conversationId = existingConvo?.id;

      // Create conversation if doesn't exist
      if (!conversationId) {
        const { data: newConvo, error: convoError } = await supabase
          .from('conversations')
          .insert({
            request_id: requestId,
            user1_id: requestOwnerId,
            user2_id: user?.id,
          })
          .select('id')
          .single();

        if (convoError) throw convoError;
        conversationId = newConvo.id;
      }

      // Create notification for request owner
      await supabase.from('notifications').insert({
        user_id: requestOwnerId,
        type: 'match',
        title: 'New match',
        body: `${profile?.name || 'Someone'} wants to play ${activityName} with you!`,
        data: {
          conversation_id: conversationId,
          request_id: requestId,
          from_user_id: user?.id,
          from_user_name: profile?.name,
          activity: activityName,
        },
      });

      // Ask user if they want to go to chat
      Alert.alert(
        "You're In!",
        'A chat has been started. Say hello to coordinate your activity!',
        [
          { text: 'Later', style: 'cancel' },
          { text: 'Open Chat', onPress: () => router.push(`/chat/${conversationId}`) },
        ]
      );
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  const handleSkip = async (requestId: string) => {
    // Remove from current view immediately (optimistic update)
    setRequests((prev) => prev.filter((req) => req.id !== requestId));

    // Save to database so it stays hidden
    try {
      await supabase.from('skipped_requests').insert({
        user_id: user?.id,
        request_id: requestId,
      });
    } catch (error) {
      // Silently fail - the UI already updated
      console.error('Error saving skip:', error);
    }
  };

  const getActivityInfo = (activity: string) => {
    return ACTIVITIES.find((a) => a.value === activity) || { emoji: '', label: activity };
  };

  const formatTimeAgo = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  // Generate consistent rating based on user ID (for demo)
  const getUserRating = (userId: string) => {
    const hash = userId.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
    return (3.5 + (hash % 16) / 10).toFixed(1);
  };

  const renderRequestCard = ({ item }: { item: ActivityRequest }) => {
    const activityInfo = getActivityInfo(item.activity);
    const userProfile = item.profile;

    return (
      <View style={styles.card}>
        {/* Header */}
        <View style={styles.cardHeader}>
          <Image
            source={
              userProfile?.photo_url
                ? { uri: userProfile.photo_url, cache: 'reload' }
                : require('@/assets/images/icon.png')
            }
            style={styles.avatar}
          />
          <View style={styles.userInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.userName}>
                {userProfile?.name}, {userProfile?.age}
              </Text>
              <View style={styles.ratingBadge}>
                <Text style={styles.ratingStar}>★</Text>
                <Text style={styles.ratingText}>{getUserRating(item.user_id)}</Text>
              </View>
            </View>
            <Text style={styles.userLocation}>
              {userProfile?.area}, {userProfile?.city}
            </Text>
          </View>
          <Text style={styles.timeAgo}>{formatTimeAgo(item.created_at)}</Text>
        </View>

        {/* Activity Badge */}
        <View style={styles.activityBadge}>
          <Text style={styles.activityEmoji}>{activityInfo.emoji}</Text>
          <Text style={styles.activityName}>{activityInfo.label}</Text>
          <View style={styles.skillPill}>
            <Text style={styles.skillText}>{item.preferred_skill_level}</Text>
          </View>
        </View>

        {/* Message */}
        <Text style={styles.message}>{item.message}</Text>

        {/* When & Where */}
        <View style={styles.detailsRow}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>When:</Text>
            <Text style={styles.detailText}>{item.when_text}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Where:</Text>
            <Text style={styles.detailText}>{item.where_text}</Text>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => handleImIn(item.id, item.user_id, activityInfo.label)}
            activeOpacity={0.8}
          >
            <Text style={styles.primaryButtonText}>I'm In</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => handleSkip(item.id)}
            activeOpacity={0.7}
          >
            <Text style={styles.secondaryButtonText}>Skip</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const handleFilterPress = (activityValue: string | null) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setFilter({ ...filter, activity: activityValue });
  };

  const renderFilters = () => (
    <View style={styles.filterContainer}>
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={[{ value: null, label: 'All', emoji: '🎯' }, ...ACTIVITIES]}
        keyExtractor={(item) => item.value || 'all'}
        contentContainerStyle={styles.filterList}
        renderItem={({ item }) => {
          const isActive = filter.activity === item.value;
          return (
            <TouchableOpacity
              style={[
                styles.filterChip,
                isActive && styles.filterChipActive,
              ]}
              onPress={() => handleFilterPress(item.value)}
              activeOpacity={0.7}
            >
              <Text style={styles.filterEmoji}>{item.emoji}</Text>
              {isActive && (
                <Text style={styles.filterTextActive}>
                  {item.label}
                </Text>
              )}
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyTitle}>No requests yet</Text>
      <Text style={styles.emptySubtitle}>
        Be the first to post a request and find your activity partner!
      </Text>
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.primary} />
        <Text style={styles.loadingText}>Finding activities near you...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={theme.background} />
      {renderFilters()}
      <FlatList
        data={requests}
        renderItem={renderRequestCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            colors={[theme.primary]}
            tintColor={theme.primary}
          />
        }
        ListEmptyComponent={renderEmpty}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.background,
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: fontSize.md,
    color: theme.textSecondary,
  },
  filterContainer: {
    backgroundColor: theme.background,
    paddingTop: spacing.xs,
    paddingBottom: spacing.md,
  },
  filterList: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: 48,
    height: 48,
    backgroundColor: '#3a3a3a',
    borderRadius: 24,
    marginRight: spacing.sm,
  },
  filterChipActive: {
    width: 'auto',
    paddingHorizontal: spacing.md,
    backgroundColor: theme.primary,
  },
  filterEmoji: {
    fontSize: 22,
  },
  filterTextActive: {
    fontSize: fontSize.sm,
    color: theme.textOnPrimary,
    fontWeight: '600',
    marginLeft: spacing.sm,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: 120,
  },
  card: {
    backgroundColor: theme.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: theme.border,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.border,
  },
  userInfo: {
    flex: 1,
    marginLeft: spacing.sm,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  userName: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: theme.text,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(180, 255, 0, 0.15)',
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: radius.sm,
    gap: 2,
  },
  ratingStar: {
    fontSize: fontSize.xs,
    color: theme.primary,
  },
  ratingText: {
    fontSize: fontSize.xs,
    color: theme.primary,
    fontWeight: '600',
  },
  userLocation: {
    fontSize: fontSize.sm,
    color: theme.textSecondary,
    marginTop: 2,
  },
  timeAgo: {
    fontSize: fontSize.xs,
    color: theme.textMuted,
  },
  activityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  activityEmoji: {
    fontSize: 22,
    marginRight: spacing.sm,
  },
  activityName: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: theme.text,
  },
  skillPill: {
    marginLeft: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    backgroundColor: 'rgba(180, 255, 0, 0.15)',
    borderRadius: radius.full,
  },
  skillText: {
    fontSize: fontSize.xs,
    color: theme.primary,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  message: {
    fontSize: fontSize.md,
    color: theme.textSecondary,
    lineHeight: 22,
    marginBottom: spacing.md,
  },
  detailsRow: {
    flexDirection: 'row',
    marginBottom: spacing.md,
    gap: spacing.lg,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: fontSize.sm,
    color: theme.textMuted,
    marginRight: spacing.xs,
    fontWeight: '500',
  },
  detailText: {
    fontSize: fontSize.sm,
    color: theme.textSecondary,
  },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  primaryButton: {
    flex: 2,
    backgroundColor: theme.primary,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
    shadowColor: theme.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  primaryButtonText: {
    color: theme.textOnPrimary,
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: theme.surfaceHover,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: theme.textSecondary,
    fontSize: fontSize.md,
    fontWeight: '500',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.xl,
  },
  emptyTitle: {
    fontSize: fontSize.xl,
    fontWeight: '600',
    color: theme.text,
    marginBottom: spacing.sm,
  },
  emptySubtitle: {
    fontSize: fontSize.md,
    color: theme.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
});
