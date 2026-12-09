import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type { RouteProp } from '@react-navigation/native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import type { RootStackParamList } from '../../../../app/navigation/types';
import { clearJustSignedUp } from '../../../auth';
import { GradientButton } from '../../../auth/presentation/components/GradientButton';
import { useAppDispatch, useAppSelector } from '../../../../app/store/hooks';
import { PhotoUploadGrid } from '../components/PhotoUploadGrid';
import { ProfileCompletionButton } from '../components/ProfileCompletionButton';
import {
  AutoScrollView,
  Checkbox,
  DateOfBirthPicker,
  Dropdown,
  Section,
  TagSelectDropdown,
  TextField,
  TypeToFilterDropdown,
  TypeToSaveDropdown,
} from '../../../../shared/components';
import { colors, radii, spacing, typography } from '../../../../shared/theme';
import { HOBBIES_POOL, INTERESTS_POOL } from '../../domain/constants/tagPools';
import {
  CASTES,
  COUNTRIES,
  JOB_TITLES,
  RACES,
  RELIGIONS,
  SRI_LANKA,
  SRI_LANKA_DISTRICT_CITIES,
  SRI_LANKA_DISTRICTS,
} from '../../../discover/domain/entities/FilterOptions';
import type { Assets } from '../../domain/entities/Assets';
import type { Family, Sibling } from '../../domain/entities/Family';
import type { Lifestyle } from '../../domain/entities/Lifestyle';
import type { Profile, ProfilePhoto } from '../../domain/entities/Profile';
import {
  assetsStatusOptions,
  educationStatusOptions,
  genderOptions,
  incomeRangeOptions,
  jobStatusOptions,
  lifestyleHabitOptions,
  managedByOptions,
  maritalStatusOptions,
  qualificationStatusOptions,
  siblingRelationshipOptions,
} from '../constants/profileLabels';
import { useMyProfile } from '../hooks/useMyProfile';
import { useUpdateMyProfile } from '../hooks/useUpdateMyProfile';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'EditProfile'>;
type EditProfileRouteProp = RouteProp<RootStackParamList, 'EditProfile'>;

/** Upper bound on how many per-sibling entries the form will render, to keep the screen usable. */
const MAX_SIBLINGS = 20;

function createDefaultSibling(): Sibling {
  return { relationship: 'olderBrother', maritalStatus: 'neverMarried', occupation: '' };
}

/** Resizes `siblings` to `count` entries, preserving existing entries and padding/truncating as needed. */
function normalizeSiblings(siblings: Sibling[], count: number): Sibling[] {
  const target = Number.isNaN(count) ? 0 : Math.max(0, Math.min(count, MAX_SIBLINGS));
  const next = siblings.slice(0, target);
  while (next.length < target) {
    next.push(createDefaultSibling());
  }
  return next;
}

type FormState = {
  firstName: string;
  lastName: string;
  managedBy: NonNullable<Profile['managedBy']>;
  photos: ProfilePhoto[];
  aboutMe: string;
  hobbies: string[];
  interests: string[];
  gender: Profile['basicInfo']['gender'];
  race: string;
  religion: string;
  caste: string;
  dateOfBirthMasked: string;
  maritalStatus: Profile['basicInfo']['maritalStatus'];
  heightLabel: string;
  qualification: Profile['education']['qualification'];
  qualificationStatus: Profile['education']['qualificationStatus'];
  jobStatus: Profile['profession']['jobStatus'];
  occupation: string;
  incomeRange: Profile['profession']['incomeRange'];
  city: string;
  district: string;
  country: string;
  fatherOccupation: string;
  motherOccupation: string;
  siblingCount: string;
  siblings: Sibling[];
  smoking: Lifestyle['smoking'];
  alcohol: Lifestyle['alcohol'];
  assetsStatus: Assets['status'];
  contactPhoneNumber: string;
  showContactToConnections: boolean;
};

// Your own profile always carries these sections; the fallbacks only satisfy the types
// (other viewers may receive them as null — see ProfileAccess).
const EMPTY_FAMILY: Family = { siblingCount: 0, siblings: [] };
const EMPTY_LIFESTYLE: Lifestyle = { smoking: 'preferNotToSay', alcohol: 'preferNotToSay' };
const EMPTY_ASSETS: Assets = { status: 'preferNotToSay' };

function toFormState(profile: Profile): FormState {
  const family = profile.family ?? EMPTY_FAMILY;
  const lifestyle = profile.lifestyle ?? EMPTY_LIFESTYLE;
  const assets = profile.assets ?? EMPTY_ASSETS;
  return {
    firstName: profile.firstName,
    lastName: profile.lastName,
    managedBy: profile.managedBy ?? 'self',
    photos: profile.photos,
    aboutMe: profile.aboutMe ?? '',
    hobbies: profile.hobbies,
    interests: profile.interests,
    gender: profile.basicInfo.gender,
    race: profile.basicInfo.race,
    religion: profile.basicInfo.religion,
    caste: profile.basicInfo.caste ?? '',
    dateOfBirthMasked: profile.basicInfo.dateOfBirthMasked,
    maritalStatus: profile.basicInfo.maritalStatus,
    heightLabel: profile.basicInfo.heightLabel,
    qualification: profile.education.qualification,
    qualificationStatus: profile.education.qualificationStatus,
    jobStatus: profile.profession.jobStatus,
    occupation: profile.profession.occupation,
    incomeRange: profile.profession.incomeRange,
    city: profile.residency.city,
    district: profile.residency.district,
    country: profile.residency.country,
    fatherOccupation: family.fatherOccupation ?? '',
    motherOccupation: family.motherOccupation ?? '',
    siblingCount: String(family.siblingCount),
    siblings: normalizeSiblings(family.siblings, family.siblingCount),
    smoking: lifestyle.smoking,
    alcohol: lifestyle.alcohol,
    assetsStatus: assets.status,
    contactPhoneNumber: profile.contactPhoneNumber ?? '',
    showContactToConnections: profile.showContactToConnections ?? true,
  };
}

type StepKey =
  | 'basicInfo'
  | 'photos'
  | 'aboutMe'
  | 'educationProfession'
  | 'country'
  | 'familyDetails'
  | 'otherDetails'
  | 'hobbiesInterests';

interface StepDefinition {
  key: StepKey;
  /** Key under editProfile.steps.* — resolved via t() at render time since STEPS is a module-level constant. */
  titleKey: string;
  /** Whether this step's required fields are filled in. Steps with no required fields are always complete. */
  isComplete: (form: FormState) => boolean;
}

const STEPS: StepDefinition[] = [
  {
    key: 'basicInfo',
    titleKey: 'basicInfo',
    isComplete: (form) =>
      [form.firstName, form.lastName, form.race, form.religion, form.caste, form.dateOfBirthMasked, form.heightLabel].every(
        (value) => value.trim().length > 0,
      ),
  },
  {
    key: 'photos',
    titleKey: 'photos',
    // Entirely optional — the user adds photos "if they like".
    isComplete: () => true,
  },
  {
    key: 'aboutMe',
    titleKey: 'aboutMe',
    isComplete: (form) => form.aboutMe.trim().length > 0,
  },
  {
    key: 'educationProfession',
    titleKey: 'educationProfession',
    isComplete: (form) => form.occupation.trim().length > 0,
  },
  {
    key: 'country',
    titleKey: 'country',
    isComplete: (form) =>
      form.country.trim().length > 0 && (form.country !== SRI_LANKA || (form.district.trim().length > 0 && form.city.trim().length > 0)),
  },
  {
    key: 'familyDetails',
    titleKey: 'familyDetails',
    isComplete: () => true,
  },
  {
    key: 'otherDetails',
    titleKey: 'otherDetails',
    isComplete: () => true,
  },
  {
    key: 'hobbiesInterests',
    titleKey: 'hobbiesInterests',
    isComplete: (form) => form.hobbies.length > 0 && form.interests.length > 0,
  },
];

function computeProgress(form: FormState): number {
  const completed = STEPS.filter((step) => step.isComplete(form)).length;
  return completed / STEPS.length;
}

export function EditProfileScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const { params } = useRoute<EditProfileRouteProp>();
  const isOnboarding = params?.onboarding === true;
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const fallbackName = user ? `${user.firstName} ${user.lastName}`.trim() : '';
  const { profile, isLoading } = useMyProfile(user?.id ?? '', fallbackName);
  const { mutateAsync, isPending } = useUpdateMyProfile(user?.id ?? '');

  const [stepIndex, setStepIndex] = useState(0);
  const [form, setForm] = useState<FormState | null>(null);
  // Snapshot of the last-saved (or just-loaded) form, used to detect unsaved
  // edits so the floating save button can visually distinguish "nothing to
  // save" from "you have changes" without a separate dirty flag to keep in sync.
  const [savedForm, setSavedForm] = useState<FormState | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      const next = toFormState(profile);
      setForm(next);
      setSavedForm(next);
    }
  }, [profile]);

  const isDirty = form !== null && savedForm !== null && JSON.stringify(form) !== JSON.stringify(savedForm);

  const set = <K extends keyof FormState>(key: K) => (value: FormState[K]) =>
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));

  const setSiblingCount = (value: string) =>
    setForm((prev) =>
      prev
        ? { ...prev, siblingCount: value, siblings: normalizeSiblings(prev.siblings, Number.parseInt(value, 10)) }
        : prev,
    );

  const updateSibling = <K extends keyof Sibling>(index: number, key: K) => (value: Sibling[K]) =>
    setForm((prev) =>
      prev
        ? { ...prev, siblings: prev.siblings.map((sibling, i) => (i === index ? { ...sibling, [key]: value } : sibling)) }
        : prev,
    );

  const selectCountry = (country: string | null) =>
    setForm((prev) => (prev ? { ...prev, country: country ?? '', district: '', city: '' } : prev));

  const selectDistrict = (district: string | null) =>
    setForm((prev) => (prev ? { ...prev, district: district ?? '', city: '' } : prev));

  const selectCity = (city: string | null) => setForm((prev) => (prev ? { ...prev, city: city ?? '' } : prev));

  const isSriLanka = form?.country === SRI_LANKA;
  const cityOptions = form?.district ? SRI_LANKA_DISTRICT_CITIES[form.district] ?? [] : [];

  const progress = form ? computeProgress(form) : 0;
  const isComplete = progress >= 1;
  const currentStepIncomplete = form ? !STEPS[stepIndex].isComplete(form) : false;

  const handleSubmit = async () => {
    if (!form) return;
    setError(null);

    const siblingCount = Number.parseInt(form.siblingCount, 10);
    if (form.siblingCount.trim() && Number.isNaN(siblingCount)) {
      setError(t('editProfile.errors.siblingCountNumber'));
      return;
    }

    const isFinishingOnboarding = isOnboarding && isComplete;

    try {
      await mutateAsync({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        managedBy: form.managedBy,
        photos: form.photos,
        aboutMe: form.aboutMe.trim(),
        hobbies: form.hobbies,
        interests: form.interests,
        basicInfo: {
          gender: form.gender,
          race: form.race.trim(),
          religion: form.religion.trim(),
          caste: form.caste.trim(),
          dateOfBirthMasked: form.dateOfBirthMasked.trim(),
          maritalStatus: form.maritalStatus,
          heightLabel: form.heightLabel.trim(),
        },
        education: {
          qualification: form.qualification,
          qualificationStatus: form.qualificationStatus,
        },
        profession: {
          jobStatus: form.jobStatus,
          occupation: form.occupation.trim(),
          incomeRange: form.incomeRange,
        },
        residency: {
          city: form.city.trim(),
          district: form.district.trim(),
          country: form.country.trim(),
        },
        family: {
          fatherOccupation: form.fatherOccupation.trim() || undefined,
          motherOccupation: form.motherOccupation.trim() || undefined,
          siblingCount: form.siblingCount.trim() ? siblingCount : 0,
          siblings: form.siblings.map((sibling) => ({
            ...sibling,
            occupation: sibling.occupation?.trim() || undefined,
          })),
        },
        lifestyle: {
          smoking: form.smoking,
          alcohol: form.alcohol,
        },
        assets: {
          status: form.assetsStatus,
        },
        contact: {
          phoneNumber: form.contactPhoneNumber.trim(),
          showToConnections: form.showContactToConnections,
        },
      });

      if (isFinishingOnboarding) {
        dispatch(clearJustSignedUp());
        navigation.replace('Main');
      } else if (!isOnboarding) {
        Alert.alert(t('editProfile.alerts.updatedTitle'), t('editProfile.alerts.updatedMessage'), [
          { text: t('common.ok'), onPress: () => navigation.goBack() },
        ]);
      }
      // Onboarding + was dirty: a plain progress save — stay on the wizard, no alert/navigation.
    } catch (err) {
      setError(err instanceof Error ? err.message : t('editProfile.errors.generic'));
    }
  };

  const stepTabsBar = form && (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.stepTabs}
      style={[styles.stepTabsRow, isOnboarding && styles.stepTabsRowOnHero]}
    >
      {STEPS.map((step, index) => {
        const isActive = index === stepIndex;
        const isDone = step.isComplete(form);
        return (
          <Pressable
            key={step.key}
            onPress={() => setStepIndex(index)}
            accessibilityRole="button"
            accessibilityLabel={t(`editProfile.steps.${step.titleKey}`)}
            hitSlop={4}
            style={[
              styles.stepTab,
              isOnboarding && styles.stepTabOnHero,
              isActive && (isOnboarding ? styles.stepTabActiveOnHero : styles.stepTabActive),
            ]}
          >
            {isDone && (
              <Ionicons
                name="checkmark-circle"
                size={14}
                color={
                  isActive
                    ? isOnboarding
                      ? colors.textInverse
                      : colors.onPrimary
                    : isOnboarding
                      ? colors.text
                      : colors.primaryDark
                }
                style={styles.stepTabIcon}
              />
            )}
            <Text
              style={[
                styles.stepTabLabel,
                isOnboarding && styles.stepTabLabelOnHero,
                isActive && (isOnboarding ? styles.stepTabLabelActiveOnHero : styles.stepTabLabelActive),
              ]}
            >
              {t(`editProfile.steps.${step.titleKey}`)}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      {isOnboarding && (
        <LinearGradient
          colors={colors.gradients.primary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <Text style={styles.heroTitle}>{t('editProfile.hero.title')}</Text>
          {stepTabsBar}
        </LinearGradient>
      )}

      {isLoading || !form ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : (
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          {!isOnboarding && stepTabsBar}

          <AutoScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            {STEPS[stepIndex].key === 'basicInfo' && (
              <Section title={t('editProfile.steps.basicInfo')} isIncomplete={currentStepIncomplete}>
                <TextField
                  label={t('editProfile.basicInfo.firstNameLabel')}
                  value={form.firstName}
                  onChangeText={set('firstName')}
                  placeholder={t('editProfile.basicInfo.firstNamePlaceholder')}
                />
                <TextField
                  label={t('editProfile.basicInfo.lastNameLabel')}
                  value={form.lastName}
                  onChangeText={set('lastName')}
                  placeholder={t('editProfile.basicInfo.lastNamePlaceholder')}
                />
                <Dropdown
                  label={t('editProfile.basicInfo.managedByLabel')}
                  options={managedByOptions(t)}
                  value={form.managedBy}
                  onChange={set('managedBy')}
                />
                <Dropdown
                  label={t('editProfile.basicInfo.genderLabel')}
                  options={genderOptions(t)}
                  value={form.gender}
                  onChange={set('gender')}
                />
                <TypeToSaveDropdown
                  label={t('editProfile.basicInfo.raceLabel')}
                  options={RACES}
                  value={form.race}
                  onChangeText={set('race')}
                  placeholder={t('editProfile.basicInfo.racePlaceholder')}
                />
                <TypeToSaveDropdown
                  label={t('editProfile.basicInfo.religionLabel')}
                  options={RELIGIONS}
                  value={form.religion}
                  onChangeText={set('religion')}
                  placeholder={t('editProfile.basicInfo.religionPlaceholder')}
                />
                <TypeToSaveDropdown
                  label={t('editProfile.basicInfo.casteLabel')}
                  options={CASTES}
                  value={form.caste}
                  onChangeText={set('caste')}
                  placeholder={t('editProfile.basicInfo.castePlaceholder')}
                />
                <DateOfBirthPicker
                  label={t('editProfile.basicInfo.birthdayLabel')}
                  value={form.dateOfBirthMasked}
                  onChange={set('dateOfBirthMasked')}
                />
                <Dropdown
                  label={t('editProfile.basicInfo.marriageStatusLabel')}
                  options={maritalStatusOptions(t)}
                  value={form.maritalStatus}
                  onChange={set('maritalStatus')}
                />
                <TextField
                  label={t('editProfile.basicInfo.heightLabel')}
                  value={form.heightLabel}
                  onChangeText={set('heightLabel')}
                  placeholder={t('editProfile.basicInfo.heightPlaceholder')}
                />
              </Section>
            )}

            {STEPS[stepIndex].key === 'photos' && (
              <Section title={t('editProfile.steps.photos')} isIncomplete={currentStepIncomplete}>
                <PhotoUploadGrid photos={form.photos} onChange={set('photos')} />
                <Text style={styles.photoHint}>{t('editProfile.photos.hint')}</Text>
              </Section>
            )}

            {STEPS[stepIndex].key === 'aboutMe' && (
              <Section title={t('editProfile.steps.aboutMe')} isIncomplete={currentStepIncomplete}>
                <TextField
                  label={t('editProfile.aboutMe.descriptionLabel')}
                  value={form.aboutMe}
                  onChangeText={set('aboutMe')}
                  placeholder={t('editProfile.aboutMe.descriptionPlaceholder')}
                  multiline
                  numberOfLines={6}
                />
              </Section>
            )}

            {STEPS[stepIndex].key === 'educationProfession' && (
              <Section title={t('editProfile.steps.educationProfession')} isIncomplete={currentStepIncomplete}>
                <Dropdown
                  label={t('editProfile.educationProfession.qualificationLabel')}
                  options={educationStatusOptions(t)}
                  value={form.qualification}
                  onChange={set('qualification')}
                />
                <Dropdown
                  label={t('editProfile.educationProfession.qualificationStatusLabel')}
                  options={qualificationStatusOptions(t)}
                  value={form.qualificationStatus}
                  onChange={set('qualificationStatus')}
                />
                <Dropdown
                  label={t('editProfile.educationProfession.jobStatusLabel')}
                  options={jobStatusOptions(t)}
                  value={form.jobStatus}
                  onChange={set('jobStatus')}
                />
                <TypeToSaveDropdown
                  label={t('editProfile.educationProfession.jobLabel')}
                  options={JOB_TITLES}
                  value={form.occupation}
                  onChangeText={set('occupation')}
                  placeholder={t('editProfile.educationProfession.jobPlaceholder')}
                />
                <Dropdown
                  label={t('editProfile.educationProfession.incomeLabel')}
                  options={incomeRangeOptions(t)}
                  value={form.incomeRange}
                  onChange={set('incomeRange')}
                />
              </Section>
            )}

            {STEPS[stepIndex].key === 'country' && (
              <Section title={t('editProfile.steps.country')} isIncomplete={currentStepIncomplete}>
                <TypeToFilterDropdown
                  label={t('editProfile.country.countryLabel')}
                  options={COUNTRIES}
                  value={form.country || null}
                  onChange={selectCountry}
                />

                {isSriLanka && (
                  <TypeToFilterDropdown
                    label={t('editProfile.country.districtLabel')}
                    options={SRI_LANKA_DISTRICTS}
                    value={form.district || null}
                    onChange={selectDistrict}
                  />
                )}

                {isSriLanka && form.district && (
                  <TypeToFilterDropdown
                    label={t('editProfile.country.cityLabel')}
                    options={cityOptions}
                    value={form.city || null}
                    onChange={selectCity}
                  />
                )}
              </Section>
            )}

            {STEPS[stepIndex].key === 'familyDetails' && (
              <Section title={t('editProfile.steps.familyDetails')} isIncomplete={currentStepIncomplete}>
                <TextField
                  label={t('editProfile.familyDetails.fatherJobLabel')}
                  value={form.fatherOccupation}
                  onChangeText={set('fatherOccupation')}
                  placeholder={t('editProfile.familyDetails.fatherJobPlaceholder')}
                />
                <TextField
                  label={t('editProfile.familyDetails.motherJobLabel')}
                  value={form.motherOccupation}
                  onChangeText={set('motherOccupation')}
                  placeholder={t('editProfile.familyDetails.motherJobPlaceholder')}
                />
                <TextField
                  label={t('editProfile.familyDetails.siblingCountLabel')}
                  value={form.siblingCount}
                  onChangeText={setSiblingCount}
                  placeholder="0"
                />

                {form.siblings.map((sibling, index) => (
                  <View key={index} style={styles.siblingCard}>
                    <Text style={styles.siblingTitle}>
                      {t('editProfile.familyDetails.siblingTitle', { number: index + 1 })}
                    </Text>
                    <Dropdown
                      label={t('editProfile.familyDetails.siblingRelationLabel')}
                      options={siblingRelationshipOptions(t)}
                      value={sibling.relationship}
                      onChange={updateSibling(index, 'relationship')}
                    />
                    <Dropdown
                      label={t('editProfile.familyDetails.siblingMarriageStatusLabel')}
                      options={maritalStatusOptions(t)}
                      value={sibling.maritalStatus}
                      onChange={updateSibling(index, 'maritalStatus')}
                    />
                    <TypeToSaveDropdown
                      label={t('editProfile.familyDetails.siblingJobLabel')}
                      placeholder={t('editProfile.familyDetails.siblingJobPlaceholder')}
                      options={JOB_TITLES}
                      value={sibling.occupation ?? ''}
                      onChangeText={updateSibling(index, 'occupation')}
                    />
                  </View>
                ))}
              </Section>
            )}

            {STEPS[stepIndex].key === 'otherDetails' && (
              <Section title={t('editProfile.steps.otherDetails')} isIncomplete={currentStepIncomplete}>
                <Dropdown
                  label={t('editProfile.otherDetails.assetsLabel')}
                  options={assetsStatusOptions(t)}
                  value={form.assetsStatus}
                  onChange={set('assetsStatus')}
                />
                <Dropdown
                  label={t('editProfile.otherDetails.smokingLabel')}
                  options={lifestyleHabitOptions(t)}
                  value={form.smoking}
                  onChange={set('smoking')}
                />
                <Dropdown
                  label={t('editProfile.otherDetails.alcoholLabel')}
                  options={lifestyleHabitOptions(t)}
                  value={form.alcohol}
                  onChange={set('alcohol')}
                />
                <TextField
                  label={t('editProfile.contact.phoneLabel')}
                  placeholder={t('editProfile.contact.phonePlaceholder')}
                  value={form.contactPhoneNumber}
                  onChangeText={set('contactPhoneNumber')}
                  keyboardType="phone-pad"
                />
                <Checkbox
                  label={t('editProfile.contact.showToConnections')}
                  checked={form.showContactToConnections}
                  onToggle={() => set('showContactToConnections')(!form.showContactToConnections)}
                />
                <Text style={styles.photoHint}>{t('editProfile.contact.hint')}</Text>
              </Section>
            )}

            {STEPS[stepIndex].key === 'hobbiesInterests' && (
              <Section title={t('editProfile.steps.hobbiesInterests')} isIncomplete={currentStepIncomplete}>
                <TagSelectDropdown
                  label={t('editProfile.hobbiesInterests.hobbiesLabel')}
                  suggestions={HOBBIES_POOL}
                  selected={form.hobbies}
                  onChange={set('hobbies')}
                />
                <TagSelectDropdown
                  label={t('editProfile.hobbiesInterests.interestsLabel')}
                  suggestions={INTERESTS_POOL}
                  selected={form.interests}
                  onChange={set('interests')}
                />
              </Section>
            )}

          </AutoScrollView>
        </KeyboardAvoidingView>
      )}

      {form && (
        <View style={[styles.floatingFooter, { paddingBottom: insets.bottom + spacing.md }]}>
          {error && <Text style={styles.errorText}>{error}</Text>}

          <View style={styles.footerNavRow}>
            {stepIndex > 0 && (
              <View style={styles.footerNavButton}>
                <GradientButton
                  label={t('editProfile.footer.back')}
                  variant="outline"
                  onPress={() => setStepIndex((index) => index - 1)}
                />
              </View>
            )}
            {stepIndex < STEPS.length - 1 && (
              <View style={styles.footerNavButton}>
                <GradientButton
                  label={t('editProfile.footer.next')}
                  icon="arrow-forward"
                  onPress={() => setStepIndex((index) => index + 1)}
                />
              </View>
            )}
          </View>

          {isOnboarding ? (
            <ProfileCompletionButton
              label={!isComplete && isDirty ? t('editProfile.footer.saveProfile') : t('editProfile.footer.completeProfile')}
              icon={isComplete ? 'arrow-forward' : undefined}
              progress={progress}
              disabled={!isDirty && !isComplete}
              onPress={handleSubmit}
              isLoading={isPending}
            />
          ) : (
            <GradientButton
              label={t('editProfile.footer.saveChanges')}
              onPress={handleSubmit}
              isLoading={isPending}
              disabled={!isDirty}
            />
          )}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: spacing.xl2,
    paddingBottom: spacing.giant * 2,
  },
  floatingFooter: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.xl2,
    paddingTop: spacing.md,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.sm,
  },
  footerNavRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  footerNavButton: {
    flex: 1,
  },
  stepTabsRow: {
    flexGrow: 0,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  stepTabs: {
    paddingHorizontal: spacing.xl2,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  stepTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceMuted,
  },
  stepTabActive: {
    backgroundColor: colors.primary,
  },
  stepTabIcon: {
    marginRight: spacing.xs,
  },
  stepTabLabel: {
    ...typography.caption,
    color: colors.textMuted,
  },
  stepTabLabelActive: {
    ...typography.bodyStrong,
    fontSize: 13,
    color: colors.onPrimary,
  },
  stepTabsRowOnHero: {
    borderBottomWidth: 0,
    marginHorizontal: -spacing.xl2,
  },
  stepTabOnHero: {
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
  },
  stepTabActiveOnHero: {
    backgroundColor: colors.accent,
  },
  stepTabLabelOnHero: {
    color: colors.text,
  },
  stepTabLabelActiveOnHero: {
    ...typography.bodyStrong,
    fontSize: 13,
    color: colors.textInverse,
  },
  hero: {
    paddingHorizontal: spacing.xl2,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomLeftRadius: radii.lg,
    borderBottomRightRadius: radii.lg,
  },
  heroTitle: {
    ...typography.h2,
    color: colors.onPrimary,
    marginBottom: spacing.sm,
  },
  errorText: {
    ...typography.caption,
    color: colors.danger,
    textAlign: 'center',
  },
  photoHint: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.md,
  },
  siblingCard: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: spacing.lg,
    marginBottom: spacing.md,
    backgroundColor: colors.surfaceMuted,
  },
  siblingTitle: {
    ...typography.bodyStrong,
    color: colors.text,
    marginBottom: spacing.sm,
  },
});
