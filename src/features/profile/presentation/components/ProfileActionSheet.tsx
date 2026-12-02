import { Alert, Modal, Pressable, Share, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { colors, radii, spacing, typography } from '../../../../shared/theme';
import type { RelationshipStatus } from '../../domain/entities/ProfileEnums';
import type { Verification } from '../../domain/entities/Verification';

interface ProfileActionSheetProps {
  visible: boolean;
  onClose: () => void;
  profileName: string;
  relationshipStatus: RelationshipStatus;
  verification: Verification;
  isBlocked: boolean;
  /** Absent for guests and your own profile — those menu items are then hidden. */
  onReport?: () => void;
  onToggleBlock?: () => void;
  onCancelRequest: () => void;
}

export function ProfileActionSheet({
  visible,
  onClose,
  profileName,
  relationshipStatus,
  verification,
  isBlocked,
  onReport,
  onToggleBlock,
  onCancelRequest,
}: ProfileActionSheetProps) {
  const canCancelRequest = relationshipStatus === 'sent' || relationshipStatus === 'pending';

  const closeThen = (action: () => void) => () => {
    onClose();
    action();
  };

  const verifiedItems = [
    verification.phoneVerified && 'Phone',
    verification.emailVerified && 'Email',
    verification.identityVerified && 'Identity',
    verification.photoVerified && 'Photo',
    verification.professionVerified && 'Profession',
    verification.educationVerified && 'Education',
  ].filter(Boolean) as string[];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <View style={styles.sheet}>
          {canCancelRequest && (
            <MenuItem
              icon="close-circle-outline"
              label="Cancel Request"
              onPress={closeThen(onCancelRequest)}
            />
          )}

          <MenuItem
            icon="shield-checkmark-outline"
            label="View verification information"
            onPress={closeThen(() =>
              Alert.alert(
                'Verification',
                verifiedItems.length > 0
                  ? `Verified: ${verifiedItems.join(', ')}`
                  : 'This profile has not completed verification yet.'
              )
            )}
          />

          <MenuItem
            icon="share-social-outline"
            label="Share Profile"
            onPress={closeThen(() => {
              Share.share({ message: `Take a look at ${profileName}'s matrimonial profile.` }).catch(() => {});
            })}
          />

          <MenuItem
            icon="eye-off-outline"
            label="Hide Profile"
            onPress={closeThen(() => Alert.alert('Profile hidden', 'This profile is now hidden from your discovery feed.'))}
          />

          {onReport && <MenuItem icon="flag-outline" label="Report Profile" onPress={closeThen(onReport)} />}

          {onToggleBlock && (
            <MenuItem
              icon={isBlocked ? 'lock-open-outline' : 'ban-outline'}
              label={isBlocked ? 'Unblock Profile' : 'Block Profile'}
              danger={!isBlocked}
              onPress={closeThen(onToggleBlock)}
            />
          )}
        </View>
      </Pressable>
    </Modal>
  );
}

interface MenuItemProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  danger?: boolean;
  onPress: () => void;
}

function MenuItem({ icon, label, danger = false, onPress }: MenuItemProps) {
  return (
    <Pressable onPress={onPress} style={styles.menuItem} accessibilityRole="button">
      <Ionicons name={icon} size={20} color={danger ? colors.danger : colors.text} />
      <Text style={[styles.menuLabel, danger && styles.menuLabelDanger]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  menuLabel: {
    ...typography.body,
    color: colors.text,
  },
  menuLabelDanger: {
    color: colors.danger,
  },
});
