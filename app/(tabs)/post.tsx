import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { ACTIVITIES, Activity, SkillLevel, Gender } from '@/types/database';
import { theme, spacing, radius, fontSize } from '@/constants/Colors';

export default function PostRequestScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const [activity, setActivity] = useState<Activity | null>(null);
  const [whenText, setWhenText] = useState('');
  const [whereText, setWhereText] = useState('');
  const [message, setMessage] = useState('');
  const [skillLevel, setSkillLevel] = useState<SkillLevel | 'any'>('any');
  const [genderPreference, setGenderPreference] = useState<Gender | 'any'>('any');

  const handlePost = async () => {
    if (!activity) {
      Alert.alert('Select Activity', 'Please choose an activity first');
      return;
    }
    if (!whenText.trim()) {
      Alert.alert('When?', 'Please specify when you want to play');
      return;
    }
    if (!whereText.trim()) {
      Alert.alert('Where?', 'Please specify where you want to play');
      return;
    }
    if (!message.trim()) {
      Alert.alert('Add Details', 'Write a short message about what you are looking for');
      return;
    }

    setIsLoading(true);

    try {
      const { error } = await supabase.from('activity_requests').insert({
        user_id: user?.id,
        activity,
        when_text: whenText.trim(),
        where_text: whereText.trim(),
        message: message.trim(),
        preferred_skill_level: skillLevel,
        gender_preference: genderPreference,
        status: 'open',
      });

      if (error) throw error;

      Alert.alert('Posted!', 'Your request is now live. Check your Profile to see responses.', [
        { text: 'Got it', onPress: () => router.replace('/(tabs)') },
      ]);

      // Reset form
      setActivity(null);
      setWhenText('');
      setWhereText('');
      setMessage('');
      setSkillLevel('any');
      setGenderPreference('any');
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const getSelectedActivityInfo = () => {
    if (!activity) return null;
    return ACTIVITIES.find(a => a.value === activity);
  };

  const selectedActivity = getSelectedActivityInfo();

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <StatusBar barStyle="light-content" backgroundColor={theme.background} />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Find a Partner</Text>
        <Text style={styles.headerSubtitle}>Post what you want to play</Text>
      </View>

      <View style={styles.content}>
        {/* Activity Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>What do you want to play?</Text>
          <View style={styles.activityGrid}>
            {ACTIVITIES.map(({ value, label, emoji }) => (
              <TouchableOpacity
                key={value}
                style={[
                  styles.activityChip,
                  activity === value && styles.activityChipSelected,
                ]}
                onPress={() => setActivity(value)}
                activeOpacity={0.7}
              >
                <Text style={styles.activityEmoji}>{emoji}</Text>
                <Text
                  style={[
                    styles.activityLabel,
                    activity === value && styles.activityLabelSelected,
                  ]}
                >
                  {label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* When & Where */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>When & Where</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>When</Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g., Tomorrow 5pm, Saturday morning"
              placeholderTextColor={theme.textMuted}
              value={whenText}
              onChangeText={setWhenText}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Where</Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g., DHA Phase 5, Any nearby court"
              placeholderTextColor={theme.textMuted}
              value={whereText}
              onChangeText={setWhereText}
            />
          </View>
        </View>

        {/* Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences</Text>

          <Text style={styles.subsectionLabel}>Skill Level</Text>
          <View style={styles.optionRow}>
            {(['any', 'beginner', 'intermediate', 'advanced'] as const).map((level) => (
              <TouchableOpacity
                key={level}
                style={[
                  styles.optionChip,
                  skillLevel === level && styles.optionChipSelected,
                ]}
                onPress={() => setSkillLevel(level)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.optionText,
                    skillLevel === level && styles.optionTextSelected,
                  ]}
                >
                  {level === 'any' ? 'Any' : level.charAt(0).toUpperCase() + level.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.subsectionLabel}>Partner Gender</Text>
          <View style={styles.optionRow}>
            {[
              { value: 'any', label: 'Anyone' },
              { value: 'male', label: 'Male' },
              { value: 'female', label: 'Female' },
            ].map((g) => (
              <TouchableOpacity
                key={g.value}
                style={[
                  styles.optionChip,
                  genderPreference === g.value && styles.optionChipSelected,
                ]}
                onPress={() => setGenderPreference(g.value as Gender | 'any')}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.optionText,
                    genderPreference === g.value && styles.optionTextSelected,
                  ]}
                >
                  {g.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Message */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Add a Message</Text>
          <TextInput
            style={styles.messageInput}
            placeholder="Tell others what you're looking for... e.g., Looking for someone to practice tennis with, any skill level welcome!"
            placeholderTextColor={theme.textMuted}
            value={message}
            onChangeText={setMessage}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Preview Card */}
        {activity && (
          <View style={styles.previewSection}>
            <Text style={styles.previewLabel}>Preview</Text>
            <View style={styles.previewCard}>
              <View style={styles.previewHeader}>
                <Text style={styles.previewEmoji}>{selectedActivity?.emoji}</Text>
                <Text style={styles.previewActivity}>{selectedActivity?.label}</Text>
                {skillLevel !== 'any' && (
                  <View style={styles.previewSkillPill}>
                    <Text style={styles.previewSkillText}>{skillLevel}</Text>
                  </View>
                )}
              </View>
              {message ? (
                <Text style={styles.previewMessage} numberOfLines={2}>{message}</Text>
              ) : (
                <Text style={styles.previewPlaceholder}>Your message will appear here...</Text>
              )}
              <View style={styles.previewDetails}>
                {whenText ? (
                  <Text style={styles.previewDetail}>When: {whenText}</Text>
                ) : null}
                {whereText ? (
                  <Text style={styles.previewDetail}>Where: {whereText}</Text>
                ) : null}
              </View>
            </View>
          </View>
        )}

        {/* Post Button */}
        <TouchableOpacity
          style={[styles.postButton, isLoading && styles.postButtonDisabled]}
          onPress={handlePost}
          disabled={isLoading}
          activeOpacity={0.8}
        >
          {isLoading ? (
            <ActivityIndicator color={theme.textOnPrimary} />
          ) : (
            <Text style={styles.postButtonText}>Post Request</Text>
          )}
        </TouchableOpacity>

        <View style={styles.bottomPadding} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  header: {
    backgroundColor: theme.surface,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  headerTitle: {
    fontSize: fontSize.xxl,
    fontWeight: '700',
    color: theme.text,
    marginBottom: spacing.xs,
  },
  headerSubtitle: {
    fontSize: fontSize.md,
    color: theme.textSecondary,
  },
  content: {
    paddingHorizontal: spacing.md,
  },
  section: {
    backgroundColor: theme.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginTop: spacing.md,
    borderWidth: 1,
    borderColor: theme.border,
  },
  sectionTitle: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: theme.text,
    marginBottom: spacing.md,
  },
  activityGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  activityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: theme.surfaceHover,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  activityChipSelected: {
    backgroundColor: theme.primaryLight + '20',
    borderColor: theme.primary,
  },
  activityEmoji: {
    fontSize: 16,
    marginRight: spacing.xs,
  },
  activityLabel: {
    fontSize: fontSize.sm,
    color: theme.text,
    fontWeight: '500',
  },
  activityLabelSelected: {
    color: theme.primaryDark,
    fontWeight: '600',
  },
  inputGroup: {
    marginBottom: spacing.sm,
  },
  inputLabel: {
    fontSize: fontSize.sm,
    fontWeight: '500',
    color: theme.textSecondary,
    marginBottom: spacing.xs,
  },
  textInput: {
    backgroundColor: theme.surfaceHover,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: fontSize.md,
    color: theme.text,
  },
  subsectionLabel: {
    fontSize: fontSize.sm,
    fontWeight: '500',
    color: theme.textSecondary,
    marginBottom: spacing.sm,
    marginTop: spacing.sm,
  },
  optionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  optionChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: theme.surfaceHover,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  optionChipSelected: {
    backgroundColor: theme.primaryLight + '20',
    borderColor: theme.primary,
  },
  optionText: {
    fontSize: fontSize.sm,
    color: theme.text,
    fontWeight: '500',
  },
  optionTextSelected: {
    color: theme.primaryDark,
    fontWeight: '600',
  },
  genderChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: theme.surfaceHover,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  genderChipSelected: {
    backgroundColor: theme.primaryLight + '20',
    borderColor: theme.primary,
  },
  genderEmoji: {
    fontSize: 16,
    marginRight: spacing.xs,
  },
  genderText: {
    fontSize: fontSize.sm,
    color: theme.text,
    fontWeight: '500',
  },
  genderTextSelected: {
    color: theme.primaryDark,
    fontWeight: '600',
  },
  messageInput: {
    backgroundColor: theme.surfaceHover,
    borderRadius: radius.md,
    padding: spacing.md,
    fontSize: fontSize.md,
    color: theme.text,
    minHeight: 120,
    textAlignVertical: 'top',
  },
  previewSection: {
    marginTop: spacing.md,
  },
  previewLabel: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: theme.textSecondary,
    marginBottom: spacing.sm,
    marginLeft: spacing.xs,
  },
  previewCard: {
    backgroundColor: theme.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: theme.border,
    borderStyle: 'dashed',
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  previewEmoji: {
    fontSize: 24,
    marginRight: spacing.sm,
  },
  previewActivity: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: theme.text,
  },
  previewSkillPill: {
    marginLeft: spacing.sm,
    backgroundColor: 'rgba(180, 255, 0, 0.15)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  previewSkillText: {
    fontSize: fontSize.xs,
    color: theme.primary,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  previewMessage: {
    fontSize: fontSize.md,
    color: theme.textSecondary,
    lineHeight: 22,
    marginBottom: spacing.sm,
  },
  previewPlaceholder: {
    fontSize: fontSize.md,
    color: theme.textMuted,
    fontStyle: 'italic',
    marginBottom: spacing.sm,
  },
  previewDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  previewDetail: {
    fontSize: fontSize.sm,
    color: theme.textSecondary,
  },
  postButton: {
    backgroundColor: theme.primary,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
    marginTop: spacing.lg,
    shadowColor: theme.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  postButtonDisabled: {
    opacity: 0.7,
  },
  postButtonText: {
    color: theme.textOnPrimary,
    fontSize: fontSize.lg,
    fontWeight: '600',
  },
  bottomPadding: {
    height: 100,
  },
});
