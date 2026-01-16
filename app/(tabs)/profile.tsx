import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { ACTIVITIES, UserActivity, ActivityRequest } from '@/types/database';
import { theme, spacing, radius, fontSize } from '@/constants/Colors';

export default function ProfileScreen() {
  const router = useRouter();
  const { profile, signOut } = useAuth();
  const [activities, setActivities] = useState<UserActivity[]>([]);
  const [myRequests, setMyRequests] = useState<any[]>([]);
  const [stats, setStats] = useState({ requestsPosted: 0, responsesCount: 0 });
  const [isLoading, setIsLoading] = useState(true);

  // Refresh data when screen is focused (e.g., after editing profile)
  useFocusEffect(
    useCallback(() => {
      fetchProfileData();
    }, [])
  );

  const fetchProfileData = async () => {
    try {
      // Fetch user activities
      const { data: activitiesData } = await supabase
        .from('user_activities')
        .select('*')
        .eq('user_id', profile?.id);

      setActivities(activitiesData || []);

      // Fetch my requests with response count
      const { data: requestsData } = await supabase
        .from('activity_requests')
        .select(`
          *,
          expires_at,
          responses:request_responses(count)
        `)
        .eq('user_id', profile?.id)
        .order('created_at', { ascending: false })
        .limit(5);

      setMyRequests(requestsData || []);

      // Fetch stats
      const { count: requestsCount } = await supabase
        .from('activity_requests')
        .select('id', { count: 'exact' })
        .eq('user_id', profile?.id);

      const { count: responsesCount } = await supabase
        .from('request_responses')
        .select('id', { count: 'exact' })
        .eq('responder_id', profile?.id)
        .eq('status', 'accepted');

      setStats({
        requestsPosted: requestsCount || 0,
        responsesCount: responsesCount || 0,
      });
    } catch (error) {
      console.error('Error fetching profile data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const performSignOut = async () => {
    try {
      await signOut();
    } catch (error: any) {
      console.error('Sign out error:', error);
      Alert.alert('Error', 'Failed to sign out. Please try again.');
    }
  };

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: performSignOut },
      ]
    );
  };

  const handleCloseRequest = (requestId: string) => {
    Alert.alert(
      'Close Request',
      'Found a partner? Closing this will remove it from the feed.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Close',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await supabase
                .from('activity_requests')
                .update({ status: 'closed' })
                .eq('id', requestId);

              if (error) throw error;

              // Refresh the list
              setMyRequests((prev) =>
                prev.map((req) =>
                  req.id === requestId ? { ...req, status: 'closed' } : req
                )
              );

              Alert.alert('Closed!', 'Your request has been closed.');
            } catch (error: any) {
              Alert.alert('Error', error.message);
            }
          },
        },
      ]
    );
  };

  const getActivityInfo = (activity: string) => {
    return ACTIVITIES.find((a) => a.value === activity) || { emoji: '🎯', label: activity };
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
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

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <StatusBar barStyle="light-content" backgroundColor={theme.background} />
      {/* Header */}
      <View style={styles.header}>
        <Image
          key={profile?.photo_url}
          source={
            profile?.photo_url
              ? { uri: profile.photo_url, cache: 'reload' }
              : require('@/assets/images/icon.png')
          }
          style={styles.avatar}
        />
        <Text style={styles.name}>{profile?.name}</Text>
        <Text style={styles.location}>{profile?.area}, {profile?.city}</Text>
        <Text style={styles.age}>{profile?.age} years old</Text>
      </View>

      {/* Stats */}
      <View style={styles.statsCard}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{stats.requestsPosted}</Text>
          <Text style={styles.statLabel}>Requests</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{stats.responsesCount}</Text>
          <Text style={styles.statLabel}>Games</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{formatDate(profile?.created_at || '')}</Text>
          <Text style={styles.statLabel}>Joined</Text>
        </View>
      </View>

      {/* My Requests */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>My Requests</Text>
        {myRequests.length > 0 ? (
          myRequests.map((request) => {
            const activityInfo = getActivityInfo(request.activity);
            const responseCount = request.responses?.[0]?.count || 0;
            return (
              <View key={request.id} style={styles.requestCard}>
                <View style={styles.requestHeader}>
                  <Text style={styles.requestEmoji}>{activityInfo.emoji}</Text>
                  <View style={styles.requestInfo}>
                    <Text style={styles.requestActivity}>{activityInfo.label}</Text>
                    <Text style={styles.requestTime}>{formatTimeAgo(request.created_at)}</Text>
                  </View>
                  <View style={[
                    styles.statusBadge,
                    request.status === 'open' && new Date(request.expires_at) > new Date()
                      ? styles.statusOpen
                      : styles.statusClosed
                  ]}>
                    <Text style={[
                      styles.statusText,
                      request.status === 'open' && new Date(request.expires_at) <= new Date() && styles.expiredText
                    ]}>
                      {request.status === 'open' && new Date(request.expires_at) <= new Date()
                        ? 'expired'
                        : request.status}
                    </Text>
                  </View>
                </View>
                <Text style={styles.requestMessage} numberOfLines={2}>{request.message}</Text>
                <View style={styles.requestFooter}>
                  <Text style={styles.responseCount}>
                    {responseCount} {responseCount === 1 ? 'person' : 'people'} interested
                  </Text>
                  {request.status === 'open' && new Date(request.expires_at) > new Date() && (
                    <TouchableOpacity
                      style={styles.closeButton}
                      onPress={() => handleCloseRequest(request.id)}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.closeButtonText}>Close</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          })
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No requests yet</Text>
            <Text style={styles.emptySubtext}>Post your first request to find partners!</Text>
          </View>
        )}
      </View>

      {/* My Activities */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>My Sports</Text>
        <View style={styles.activitiesList}>
          {activities.map((activity) => {
            const info = getActivityInfo(activity.activity);
            return (
              <View key={activity.id} style={styles.activityChip}>
                <Text style={styles.activityEmoji}>{info.emoji}</Text>
                <Text style={styles.activityName}>{info.label}</Text>
                <View style={styles.skillPill}>
                  <Text style={styles.skillText}>
                    {activity.skill_level.charAt(0).toUpperCase() + activity.skill_level.slice(1)}
                  </Text>
                </View>
              </View>
            );
          })}
          {activities.length === 0 && (
            <Text style={styles.noActivities}>No activities selected</Text>
          )}
        </View>
      </View>

      {/* Actions */}
      <View style={styles.section}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => router.push('/edit-profile')}
          activeOpacity={0.7}
        >
          <Text style={styles.editButtonText}>Edit Profile</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut} activeOpacity={0.7}>
          <Text style={styles.signOutButtonText}>Sign Out</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.background,
  },
  header: {
    backgroundColor: theme.surface,
    alignItems: 'center',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.md,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: theme.border,
    marginBottom: spacing.md,
  },
  name: {
    fontSize: fontSize.xxl,
    fontWeight: '700',
    color: theme.text,
    marginBottom: spacing.xs,
  },
  location: {
    fontSize: fontSize.md,
    color: theme.textSecondary,
    marginBottom: spacing.xs,
  },
  age: {
    fontSize: fontSize.sm,
    color: theme.textMuted,
  },
  statsCard: {
    flexDirection: 'row',
    backgroundColor: theme.surface,
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    borderWidth: 1,
    borderColor: theme.border,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: theme.border,
  },
  statNumber: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: theme.primary,
    marginBottom: spacing.xs,
  },
  statLabel: {
    fontSize: fontSize.xs,
    color: theme.textSecondary,
  },
  section: {
    backgroundColor: theme.surface,
    marginTop: spacing.md,
    marginHorizontal: spacing.md,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: theme.border,
  },
  sectionTitle: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: theme.text,
    marginBottom: spacing.md,
  },
  requestCard: {
    backgroundColor: theme.surfaceHover,
    borderRadius: radius.sm,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  requestHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  requestEmoji: {
    fontSize: 24,
    marginRight: spacing.sm,
  },
  requestInfo: {
    flex: 1,
  },
  requestActivity: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: theme.text,
  },
  requestTime: {
    fontSize: fontSize.xs,
    color: theme.textMuted,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  statusOpen: {
    backgroundColor: 'rgba(34, 197, 94, 0.2)',
  },
  statusClosed: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
  },
  statusText: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    color: theme.success,
    textTransform: 'capitalize',
  },
  expiredText: {
    color: theme.error,
  },
  requestMessage: {
    fontSize: fontSize.sm,
    color: theme.textSecondary,
    marginBottom: spacing.sm,
  },
  requestFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  responseCount: {
    fontSize: fontSize.sm,
    color: theme.primary,
    fontWeight: '500',
  },
  closeButton: {
    backgroundColor: theme.surfaceHover,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
  },
  closeButtonText: {
    fontSize: fontSize.sm,
    color: theme.textSecondary,
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  emptyIcon: {
    fontSize: 32,
    marginBottom: spacing.sm,
  },
  emptyText: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: theme.text,
    marginBottom: spacing.xs,
  },
  emptySubtext: {
    fontSize: fontSize.sm,
    color: theme.textSecondary,
  },
  activitiesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  activityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.surfaceHover,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
  },
  activityEmoji: {
    fontSize: 18,
    marginRight: spacing.xs,
  },
  activityName: {
    fontSize: fontSize.sm,
    color: theme.text,
    marginRight: spacing.xs,
  },
  skillPill: {
    backgroundColor: 'rgba(180, 255, 0, 0.15)',
    paddingHorizontal: spacing.xs,
    paddingVertical: 1,
    borderRadius: radius.full,
  },
  skillText: {
    fontSize: 10,
    color: theme.primary,
    fontWeight: '600',
  },
  noActivities: {
    fontSize: fontSize.sm,
    color: theme.textMuted,
    fontStyle: 'italic',
  },
  editButton: {
    backgroundColor: theme.surfaceHover,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  editButtonText: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: theme.text,
  },
  signOutButton: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  signOutButtonText: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: theme.error,
  },
  bottomPadding: {
    height: 100,
  },
});
