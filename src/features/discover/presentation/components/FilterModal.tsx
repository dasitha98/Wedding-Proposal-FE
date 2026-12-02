import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { useTranslation } from 'react-i18next';

import {
  AgeRangeSlider,
  AutoScrollView,
  Checkbox,
  Dropdown,
  MultiSelectDropdown,
  TypeToFilterDropdown,
  TypeToSaveDropdown,
} from '../../../../shared/components';
import { colors, radii, spacing, typography } from '../../../../shared/theme';
import { casteLabel, maritalStatusOptions, raceLabel, religionLabel } from '../../../profile/presentation/constants/profileLabels';
import { DEFAULT_FILTERS, type DiscoverFilters } from '../../domain/entities/DiscoverFilters';
import {
  CASTES,
  COUNTRIES,
  JOB_TITLES,
  MAX_AGE,
  MIN_AGE,
  RACES,
  RELIGIONS,
  SORT_OPTIONS,
  SRI_LANKA,
  SRI_LANKA_DISTRICT_CITIES,
  SRI_LANKA_DISTRICTS,
} from '../../domain/entities/FilterOptions';
import type { Gender } from '../../domain/entities/Profile';

interface FilterModalProps {
  visible: boolean;
  filters: DiscoverFilters;
  onApply: (filters: DiscoverFilters) => void;
  onClose: () => void;
}

export function FilterModal({ visible, filters, onApply, onClose }: FilterModalProps) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState<DiscoverFilters>(filters);

  const genderOptions: Array<{ label: string; value: Gender }> = [
    { label: t('discover.filters.genderWomen'), value: 'female' },
    { label: t('discover.filters.genderMen'), value: 'male' },
  ];

  const sortOptions = SORT_OPTIONS.map((option) => ({
    ...option,
    label: option.value === 'newest' ? t('discover.filters.sortNewest') : t('discover.filters.sortOldest'),
  }));

  const religionOptions = RELIGIONS.map((religion) => ({ label: religionLabel(t, religion), value: religion }));
  const raceOptions = RACES.map((race) => ({ label: raceLabel(t, race), value: race }));
  const casteOptions = CASTES.map((caste) => ({ label: casteLabel(t, caste), value: caste }));

  // Reload the draft from the committed filters every time the sheet opens,
  // so edits made and abandoned in a previous session don't leak back in.
  useEffect(() => {
    if (visible) {
      setDraft(filters);
    }
  }, [visible, filters]);

  const patch = (partial: Partial<DiscoverFilters>) => {
    setDraft((previous) => ({ ...previous, ...partial }));
  };

  const selectCountry = (country: string | null) => {
    patch({ country, district: null, city: null });
  };

  const selectDistrict = (district: string | null) => {
    patch({ district, city: null });
  };

  const isSriLanka = draft.country === SRI_LANKA;
  const cityOptions = draft.district ? SRI_LANKA_DISTRICT_CITIES[draft.district] ?? [] : [];

  // Reset takes effect immediately (unlike every other field) so that
  // closing the sheet right after tapping it shows the unfiltered list.
  const handleReset = () => {
    setDraft(DEFAULT_FILTERS);
    onApply(DEFAULT_FILTERS);
  };

  const handleShowMatches = () => {
    onApply(draft);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <BlurView intensity={35} tint="light" style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>{t('discover.filters.title')}</Text>
            <View style={styles.headerActions}>
              <Pressable onPress={handleReset} accessibilityRole="button">
                <Text style={styles.resetLabel}>{t('discover.filters.reset')}</Text>
              </Pressable>
              <Pressable
                onPress={onClose}
                accessibilityRole="button"
                accessibilityLabel={t('discover.filters.close')}
              >
                <Ionicons name="close" size={24} color={colors.text} />
              </Pressable>
            </View>
          </View>

          <AutoScrollView showsVerticalScrollIndicator={false}>
            <Dropdown
              label={t('discover.filters.sortBy')}
              options={sortOptions}
              value={draft.sortBy}
              onChange={(sortBy) => patch({ sortBy })}
            />

            <Text style={styles.sectionTitle}>{t('discover.filters.ageRange')}</Text>
            <AgeRangeSlider
              min={MIN_AGE}
              max={MAX_AGE}
              value={draft.ageRange}
              onChange={(ageRange) => patch({ ageRange })}
            />

            <MultiSelectDropdown
              label={t('discover.filters.showMe')}
              options={genderOptions}
              selected={draft.genders}
              onChange={(genders) => {
                if (genders.length === 0) return;
                patch({ genders });
              }}
            />

            <TypeToFilterDropdown
              label={t('discover.filters.country')}
              options={COUNTRIES}
              value={draft.country}
              onChange={selectCountry}
            />

            {isSriLanka && (
              <TypeToFilterDropdown
                label={t('discover.filters.district')}
                options={SRI_LANKA_DISTRICTS}
                value={draft.district}
                onChange={selectDistrict}
              />
            )}

            {isSriLanka && draft.district && (
              <TypeToFilterDropdown
                label={t('discover.filters.city')}
                options={cityOptions}
                value={draft.city}
                onChange={(city) => patch({ city })}
              />
            )}

            <MultiSelectDropdown
              label={t('discover.filters.religion')}
              options={religionOptions}
              selected={draft.religions}
              onChange={(religions) => patch({ religions })}
            />

            <MultiSelectDropdown
              label={t('discover.filters.race')}
              options={raceOptions}
              selected={draft.races}
              onChange={(races) => patch({ races })}
            />

            <MultiSelectDropdown
              label={t('discover.filters.caste')}
              options={casteOptions}
              selected={draft.castes}
              onChange={(castes) => patch({ castes })}
            />

            <MultiSelectDropdown
              label={t('discover.filters.marriageStatus')}
              options={maritalStatusOptions(t)}
              selected={draft.maritalStatuses}
              onChange={(maritalStatuses) => patch({ maritalStatuses })}
            />

            <TypeToSaveDropdown
              label={t('discover.filters.jobTitle')}
              placeholder={t('discover.filters.jobTitlePlaceholder')}
              options={JOB_TITLES}
              value={draft.jobTitle ?? ''}
              onChangeText={(jobTitle) => patch({ jobTitle: jobTitle.length > 0 ? jobTitle : null })}
            />

            <View style={styles.checkboxGroup}>
              <Checkbox
                label={t('discover.filters.onlyForeign')}
                checked={draft.onlyForeign}
                onToggle={() => patch({ onlyForeign: !draft.onlyForeign })}
              />
              <Checkbox
                label={t('discover.filters.onlyGold')}
                checked={draft.onlyGold}
                onToggle={() => patch({ onlyGold: !draft.onlyGold })}
              />
              <Checkbox
                label={t('discover.filters.onlyWithPhotos')}
                checked={draft.onlyWithPhotos}
                onToggle={() => patch({ onlyWithPhotos: !draft.onlyWithPhotos })}
              />
            </View>
          </AutoScrollView>

          <Pressable style={styles.applyButton} onPress={handleShowMatches} accessibilityRole="button">
            <Text style={styles.applyLabel}>{t('discover.filters.showMatches')}</Text>
          </Pressable>
        </View>
      </BlurView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
    padding: spacing.xl,
    maxHeight: '85%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  headerTitle: {
    ...typography.h2,
    color: colors.text,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  resetLabel: {
    ...typography.bodyStrong,
    color: colors.primaryDark,
  },
  sectionTitle: {
    ...typography.bodyStrong,
    color: colors.text,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  checkboxGroup: {
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },
  applyButton: {
    marginTop: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: radii.pill,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  applyLabel: {
    ...typography.bodyStrong,
    color: colors.onPrimary,
  },
});
