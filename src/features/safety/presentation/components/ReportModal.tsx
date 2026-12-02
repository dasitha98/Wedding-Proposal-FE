import { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { Checkbox } from '../../../../shared/components';
import { colors, radii, spacing, typography } from '../../../../shared/theme';
import { MAX_REPORT_DETAILS, REPORT_REASONS, type ReportReason } from '../../domain/Report';
import { useReportMutation } from '../../data/api/safetyApi';

interface ReportModalProps {
  visible: boolean;
  profileId: string;
  profileName: string;
  /** Set when reporting one specific message from a chat. */
  messageId?: string;
  onClose: () => void;
  /** Called after a successful report; `blocked` is true when the user also chose to block. */
  onReported?: (blocked: boolean) => void;
}

export function ReportModal({ visible, profileId, profileName, messageId, onClose, onReported }: ReportModalProps) {
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [details, setDetails] = useState('');
  const [alsoBlock, setAlsoBlock] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDone, setIsDone] = useState(false);
  const [report, { isLoading }] = useReportMutation();

  // Each time the sheet opens it starts clean.
  useEffect(() => {
    if (visible) {
      setReason(null);
      setDetails('');
      setAlsoBlock(false);
      setError(null);
      setIsDone(false);
    }
  }, [visible]);

  const handleSubmit = async () => {
    setError(null);
    if (!reason) {
      setError('Choose a reason.');
      return;
    }
    const trimmed = details.trim();
    if (reason === 'other' && !trimmed) {
      setError('Please describe the problem.');
      return;
    }

    try {
      const result = await report({
        profileId,
        reason,
        details: trimmed || undefined,
        messageId,
        block: alsoBlock,
      }).unwrap();
      setIsDone(true);
      onReported?.(result.blocked);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title} accessibilityRole="header">
              {messageId ? 'Report message' : `Report ${profileName}`}
            </Text>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" hitSlop={10}>
              <Ionicons name="close" size={24} color={colors.text} />
            </Pressable>
          </View>

          {isDone ? (
            <View style={styles.done}>
              <Ionicons name="shield-checkmark" size={44} color={colors.primary} />
              <Text style={styles.doneTitle}>Thanks for letting us know</Text>
              <Text style={styles.doneText}>
                Our team will review this report. {alsoBlock ? `${profileName} is now blocked and can no longer contact you.` : ''}
              </Text>
              <Pressable style={[styles.submit, styles.submitEnabled, styles.doneButton]} onPress={onClose} accessibilityRole="button">
                <Text style={styles.submitLabel}>Done</Text>
              </Pressable>
            </View>
          ) : (
            <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
              <Text style={styles.subtitle}>
                Reports are confidential — {profileName} won&apos;t know who reported them.
              </Text>

              <View accessibilityRole="radiogroup">
                {REPORT_REASONS.map((option) => {
                  const selected = option.value === reason;
                  return (
                    <Pressable
                      key={option.value}
                      onPress={() => setReason(option.value)}
                      style={styles.reasonRow}
                      accessibilityRole="radio"
                      accessibilityState={{ selected }}
                    >
                      <Ionicons
                        name={selected ? 'radio-button-on' : 'radio-button-off'}
                        size={20}
                        color={selected ? colors.primaryDark : colors.textMuted}
                      />
                      <Text style={styles.reasonLabel}>{option.label}</Text>
                    </Pressable>
                  );
                })}
              </View>

              <TextInput
                style={styles.details}
                value={details}
                onChangeText={setDetails}
                placeholder={reason === 'other' ? 'Tell us what happened (required)' : 'Add details (optional)'}
                placeholderTextColor={colors.textMuted}
                multiline
                maxLength={MAX_REPORT_DETAILS}
                accessibilityLabel="Report details"
              />

              <Checkbox label={`Also block ${profileName}`} checked={alsoBlock} onToggle={() => setAlsoBlock((v) => !v)} />

              {error ? <Text style={styles.error}>{error}</Text> : null}

              <Pressable
                style={[styles.submit, reason ? styles.submitEnabled : styles.submitDisabled]}
                onPress={handleSubmit}
                disabled={isLoading}
                accessibilityRole="button"
                accessibilityState={{ disabled: !reason || isLoading }}
              >
                {isLoading ? <ActivityIndicator color={colors.onPrimary} /> : <Text style={styles.submitLabel}>Submit report</Text>}
              </Pressable>
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '90%',
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
    paddingBottom: spacing.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  title: {
    ...typography.h2,
    color: colors.text,
    flex: 1,
  },
  body: {
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  subtitle: {
    ...typography.body,
    color: colors.textMuted,
  },
  reasonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 44,
  },
  reasonLabel: {
    ...typography.body,
    color: colors.text,
    flex: 1,
  },
  details: {
    ...typography.body,
    color: colors.text,
    minHeight: 88,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: spacing.md,
    textAlignVertical: 'top',
  },
  error: {
    ...typography.caption,
    color: colors.danger,
  },
  submit: {
    minHeight: 48,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitEnabled: {
    backgroundColor: colors.primary,
  },
  submitDisabled: {
    backgroundColor: colors.surfaceMuted,
  },
  submitLabel: {
    ...typography.bodyStrong,
    color: colors.onPrimary,
  },
  done: {
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
  },
  doneButton: {
    alignSelf: 'stretch',
  },
  doneTitle: {
    ...typography.h2,
    color: colors.text,
    textAlign: 'center',
  },
  doneText: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
