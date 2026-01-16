import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { ACTIVITIES, CITIES, Activity, SkillLevel, Gender } from '@/types/database';
import { theme, spacing, radius, fontSize } from '@/constants/Colors';

interface SelectedActivity {
  activity: Activity;
  skillLevel: SkillLevel;
}

const STEP_TITLES = [
  { title: 'Basic Info', subtitle: "Let's get to know you" },
  { title: 'About You', subtitle: 'A few more details' },
  { title: 'Your Sports', subtitle: 'What do you like to play?' },
];

export default function OnboardingScreen() {
  const { user, refreshProfile } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState(1);

  const [name, setName] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [city, setCity] = useState('');
  const [area, setArea] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<Gender | null>(null);
  const [selectedActivities, setSelectedActivities] = useState<SelectedActivity[]>([]);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const toggleActivity = (activity: Activity) => {
    const exists = selectedActivities.find((a) => a.activity === activity);
    if (exists) {
      setSelectedActivities(selectedActivities.filter((a) => a.activity !== activity));
    } else {
      setSelectedActivities([...selectedActivities, { activity, skillLevel: 'beginner' }]);
    }
  };

  const setSkillLevel = (activity: Activity, skillLevel: SkillLevel) => {
    setSelectedActivities(
      selectedActivities.map((a) => (a.activity === activity ? { ...a, skillLevel } : a))
    );
  };

  const validateStep1 = () => {
    if (!name.trim()) {
      Alert.alert('Name Required', 'Please enter your name');
      return false;
    }
    if (!city) {
      Alert.alert('City Required', 'Please select your city');
      return false;
    }
    if (!area.trim()) {
      Alert.alert('Area Required', 'Please enter your area/neighborhood');
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    const ageNum = parseInt(age);
    if (!age || isNaN(ageNum) || ageNum < 13 || ageNum > 100) {
      Alert.alert('Valid Age Required', 'Please enter your age (13-100)');
      return false;
    }
    if (!gender) {
      Alert.alert('Gender Required', 'Please select your gender');
      return false;
    }
    return true;
  };

  const validateStep3 = () => {
    if (selectedActivities.length === 0) {
      Alert.alert('Activity Required', 'Please select at least one activity');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) setStep(2);
    else if (step === 2 && validateStep2()) setStep(3);
  };

  const handleSubmit = async () => {
    if (!validateStep3()) return;

    setIsLoading(true);

    try {
      let photoUrl = null;

      if (photoUri) {
        const response = await fetch(photoUri);
        const blob = await response.blob();
        const fileExt = photoUri.split('.').pop();
        const fileName = `${user!.id}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(fileName, blob, { upsert: true });

        if (!uploadError) {
          const { data } = supabase.storage.from('avatars').getPublicUrl(fileName);
          photoUrl = data.publicUrl;
        }
      }

      const { error: profileError } = await supabase.from('profiles').insert({
        id: user!.id,
        name: name.trim(),
        photo_url: photoUrl,
        city,
        area: area.trim(),
        age: parseInt(age),
        gender,
      });

      if (profileError) throw profileError;

      const activitiesData = selectedActivities.map((a) => ({
        user_id: user!.id,
        activity: a.activity,
        skill_level: a.skillLevel,
      }));

      const { error: activitiesError } = await supabase.from('user_activities').insert(activitiesData);
      if (activitiesError) throw activitiesError;

      await refreshProfile();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to create profile');
    } finally {
      setIsLoading(false);
    }
  };

  const renderStep1 = () => (
    <View style={styles.stepContent}>
      <TouchableOpacity style={styles.photoButton} onPress={pickImage} activeOpacity={0.8}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.photo} />
        ) : (
          <View style={styles.photoPlaceholder}>
            <Text style={styles.photoIcon}>+</Text>
            <Text style={styles.photoText}>Add Photo</Text>
          </View>
        )}
      </TouchableOpacity>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Your Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your name"
          placeholderTextColor={theme.textMuted}
          value={name}
          onChangeText={setName}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>City</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
          {CITIES.map((c) => (
            <TouchableOpacity
              key={c}
              style={[styles.chip, city === c && styles.chipSelected]}
              onPress={() => setCity(c)}
            >
              <Text style={[styles.chipText, city === c && styles.chipTextSelected]}>{c}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Area / Neighborhood</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g., DHA Phase 5, Gulberg"
          placeholderTextColor={theme.textMuted}
          value={area}
          onChangeText={setArea}
        />
      </View>
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.stepContent}>
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Your Age</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your age"
          placeholderTextColor={theme.textMuted}
          value={age}
          onChangeText={setAge}
          keyboardType="number-pad"
          maxLength={3}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Gender</Text>
        <View style={styles.optionRow}>
          {(['male', 'female', 'other'] as Gender[]).map((g) => (
            <TouchableOpacity
              key={g}
              style={[styles.optionButton, gender === g && styles.optionButtonSelected]}
              onPress={() => setGender(g)}
            >
                            <Text style={[styles.optionText, gender === g && styles.optionTextSelected]}>
                {g.charAt(0).toUpperCase() + g.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );

  const renderStep3 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.helperText}>Tap to select, then choose your skill level</Text>

      <ScrollView style={styles.activitiesScroll} showsVerticalScrollIndicator={false}>
        {ACTIVITIES.map(({ value, label, emoji }) => {
          const selected = selectedActivities.find((a) => a.activity === value);
          return (
            <View key={value} style={styles.activityItem}>
              <TouchableOpacity
                style={[styles.activityButton, selected && styles.activityButtonSelected]}
                onPress={() => toggleActivity(value)}
                activeOpacity={0.7}
              >
                <Text style={styles.activityEmoji}>{emoji}</Text>
                <Text style={[styles.activityLabel, selected && styles.activityLabelSelected]}>
                  {label}
                </Text>
                {selected && <Text style={styles.checkmark}>✓</Text>}
              </TouchableOpacity>

              {selected && (
                <View style={styles.skillRow}>
                  {(['beginner', 'intermediate', 'advanced'] as SkillLevel[]).map((level) => (
                    <TouchableOpacity
                      key={level}
                      style={[styles.skillChip, selected.skillLevel === level && styles.skillChipSelected]}
                      onPress={() => setSkillLevel(value, level)}
                    >
                      <Text style={[styles.skillText, selected.skillLevel === level && styles.skillTextSelected]}>
                        {level.charAt(0).toUpperCase() + level.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          );
        })}
        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={theme.background} />

      {/* Progress */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          {[1, 2, 3].map((s) => (
            <View key={s} style={[styles.progressSegment, step >= s && styles.progressSegmentActive]} />
          ))}
        </View>
        <Text style={styles.stepIndicator}>Step {step} of 3</Text>
      </View>

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>{STEP_TITLES[step - 1].title}</Text>
        <Text style={styles.subtitle}>{STEP_TITLES[step - 1].subtitle}</Text>
      </View>

      {/* Content */}
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        {step > 1 && (
          <TouchableOpacity style={styles.backButton} onPress={() => setStep(step - 1)}>
            <Text style={styles.backButtonText}>Back</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[styles.nextButton, step === 1 && styles.nextButtonFull, isLoading && styles.buttonDisabled]}
          onPress={step === 3 ? handleSubmit : handleNext}
          disabled={isLoading}
          activeOpacity={0.8}
        >
          {isLoading ? (
            <ActivityIndicator color={theme.textOnPrimary} />
          ) : (
            <Text style={styles.nextButtonText}>{step === 3 ? "Let's Go!" : 'Continue'}</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  progressContainer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  progressBar: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  progressSegment: {
    flex: 1,
    height: 4,
    backgroundColor: theme.border,
    borderRadius: 2,
  },
  progressSegmentActive: {
    backgroundColor: theme.primary,
  },
  stepIndicator: {
    fontSize: fontSize.xs,
    color: theme.textMuted,
    textAlign: 'right',
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: '700',
    color: theme.text,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: fontSize.md,
    color: theme.textSecondary,
  },
  scrollView: {
    flex: 1,
  },
  stepContent: {
    paddingHorizontal: spacing.lg,
  },
  photoButton: {
    alignSelf: 'center',
    marginBottom: spacing.lg,
  },
  photo: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  photoPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: theme.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: theme.border,
    borderStyle: 'dashed',
  },
  photoIcon: {
    fontSize: 32,
    marginBottom: spacing.xs,
  },
  photoText: {
    fontSize: fontSize.sm,
    color: theme.textSecondary,
  },
  inputGroup: {
    marginBottom: spacing.lg,
  },
  inputLabel: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: theme.text,
    marginBottom: spacing.sm,
  },
  input: {
    backgroundColor: theme.surface,
    borderWidth: 1.5,
    borderColor: theme.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: fontSize.md,
    color: theme.text,
  },
  chipScroll: {
    flexGrow: 0,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: theme.surface,
    borderRadius: radius.full,
    marginRight: spacing.sm,
    borderWidth: 1.5,
    borderColor: theme.border,
  },
  chipSelected: {
    backgroundColor: theme.primary,
    borderColor: theme.primary,
  },
  chipText: {
    fontSize: fontSize.sm,
    color: theme.text,
    fontWeight: '500',
  },
  chipTextSelected: {
    color: theme.textOnPrimary,
  },
  optionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  optionButton: {
    flex: 1,
    paddingVertical: spacing.lg,
    backgroundColor: theme.surface,
    borderRadius: radius.md,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: theme.border,
  },
  optionButtonSelected: {
    backgroundColor: theme.primary,
    borderColor: theme.primary,
  },
  optionIcon: {
    fontSize: 28,
    marginBottom: spacing.xs,
  },
  optionText: {
    fontSize: fontSize.sm,
    color: theme.text,
    fontWeight: '500',
  },
  optionTextSelected: {
    color: theme.textOnPrimary,
  },
  helperText: {
    fontSize: fontSize.sm,
    color: theme.textSecondary,
    marginBottom: spacing.md,
  },
  activitiesScroll: {
    flex: 1,
  },
  activityItem: {
    marginBottom: spacing.sm,
  },
  activityButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: theme.surface,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: theme.border,
  },
  activityButtonSelected: {
    borderColor: theme.primary,
    backgroundColor: 'rgba(180, 255, 0, 0.15)',
  },
  activityEmoji: {
    fontSize: 24,
    marginRight: spacing.md,
  },
  activityLabel: {
    flex: 1,
    fontSize: fontSize.md,
    color: theme.text,
  },
  activityLabelSelected: {
    color: theme.primaryDark,
    fontWeight: '600',
  },
  checkmark: {
    fontSize: fontSize.lg,
    color: theme.primary,
    fontWeight: 'bold',
  },
  skillRow: {
    flexDirection: 'row',
    marginTop: spacing.sm,
    gap: spacing.xs,
    paddingLeft: 52,
  },
  skillChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: theme.surfaceHover,
    borderRadius: radius.full,
  },
  skillChipSelected: {
    backgroundColor: theme.primary,
  },
  skillText: {
    fontSize: fontSize.xs,
    color: theme.textSecondary,
    fontWeight: '500',
  },
  skillTextSelected: {
    color: theme.textOnPrimary,
  },
  footer: {
    flexDirection: 'row',
    padding: spacing.md,
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.border,
    backgroundColor: theme.surface,
  },
  backButton: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
    backgroundColor: theme.surfaceHover,
  },
  backButtonText: {
    fontSize: fontSize.md,
    color: theme.text,
    fontWeight: '600',
  },
  nextButton: {
    flex: 2,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
    backgroundColor: theme.primary,
    shadowColor: theme.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  nextButtonFull: {
    flex: 1,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  nextButtonText: {
    fontSize: fontSize.md,
    color: theme.textOnPrimary,
    fontWeight: '600',
  },
});
