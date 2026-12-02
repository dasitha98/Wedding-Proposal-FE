import { useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, StyleSheet, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as ImagePicker from 'expo-image-picker';

import { resolveMediaUrl } from '../../../../core/api/apiClient';
import { colors, radii, spacing } from '../../../../shared/theme';
import { useUploadPhotoMutation } from '../../data/api/profileHttpApi';
import type { ProfilePhoto } from '../../domain/entities/Profile';

const MAX_PHOTOS = 3;

interface PhotoUploadGridProps {
  photos: ProfilePhoto[];
  onChange: (photos: ProfilePhoto[]) => void;
}

/** Up to 3 photo slots: add/remove a photo, and toggle a per-photo blur — entirely the owner's choice. */
export function PhotoUploadGrid({ photos, onChange }: PhotoUploadGridProps) {
  const [uploadPhoto] = useUploadPhotoMutation();
  const [uploadingUris, setUploadingUris] = useState<Set<string>>(new Set());

  const handleAdd = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Photo access needed', 'Allow photo library access to add pictures to your profile.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (result.canceled || result.assets.length === 0) return;
    const asset = result.assets[0];
    const localUri = asset.uri;

    // Optimistic preview: show the local file immediately while the upload is in flight.
    onChange([...photos, { uri: localUri, isBlurred: false }]);
    setUploadingUris((prev) => new Set(prev).add(localUri));

    try {
      const formData = new FormData();
      const fileName = localUri.split('/').pop() ?? 'photo.jpg';
      const extensionMatch = /\.(\w+)$/.exec(fileName);
      const mimeType = extensionMatch ? `image/${extensionMatch[1].toLowerCase().replace('jpg', 'jpeg')}` : 'image/jpeg';
      formData.append('file', { uri: localUri, name: fileName, type: mimeType } as unknown as Blob);

      const uploaded = await uploadPhoto(formData).unwrap();
      onChange(
        [...photos, { uri: localUri, isBlurred: false }].map((photo) =>
          photo.uri === localUri ? { ...photo, uri: resolveMediaUrl(uploaded.uri) } : photo
        )
      );
    } catch {
      Alert.alert('Upload failed', 'Could not upload that photo. Please try again.');
      onChange(photos.filter((photo) => photo.uri !== localUri));
    } finally {
      setUploadingUris((prev) => {
        const next = new Set(prev);
        next.delete(localUri);
        return next;
      });
    }
  };

  const handleRemove = (index: number) => onChange(photos.filter((_, i) => i !== index));

  const handleToggleBlur = (index: number) =>
    onChange(photos.map((photo, i) => (i === index ? { ...photo, isBlurred: !photo.isBlurred } : photo)));

  const slots = Array.from({ length: MAX_PHOTOS }, (_, index) => photos[index] ?? null);

  return (
    <View style={styles.row}>
      {slots.map((photo, index) =>
        photo ? (
          <View key={photo.uri} style={styles.slot}>
            <Image source={{ uri: photo.uri }} style={styles.image} resizeMode="cover" />
            {photo.isBlurred && <BlurView intensity={80} tint="dark" style={StyleSheet.absoluteFill} />}
            {uploadingUris.has(photo.uri) && (
              <View style={[StyleSheet.absoluteFill, styles.uploadingOverlay]}>
                <ActivityIndicator color={colors.textInverse} />
              </View>
            )}

            <Pressable
              style={styles.removeButton}
              onPress={() => handleRemove(index)}
              accessibilityRole="button"
              accessibilityLabel="Remove photo"
              hitSlop={8}
            >
              <Ionicons name="close" size={14} color={colors.textInverse} />
            </Pressable>

            <Pressable
              style={styles.blurToggle}
              onPress={() => handleToggleBlur(index)}
              accessibilityRole="button"
              accessibilityLabel={photo.isBlurred ? 'Unblur photo' : 'Blur photo'}
              hitSlop={8}
            >
              <Ionicons name={photo.isBlurred ? 'eye-off' : 'eye-outline'} size={16} color={colors.textInverse} />
            </Pressable>
          </View>
        ) : (
          <Pressable
            key={`empty-${index}`}
            style={[styles.slot, styles.addButton]}
            onPress={handleAdd}
            accessibilityRole="button"
            accessibilityLabel="Add photo"
          >
            <Ionicons name="add" size={26} color={colors.primaryDark} />
          </Pressable>
        ),
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  slot: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: radii.md,
    overflow: 'hidden',
    backgroundColor: colors.surfaceMuted,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  uploadingOverlay: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
  },
  addButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
  },
  removeButton: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.xs,
    width: 22,
    height: 22,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  blurToggle: {
    position: 'absolute',
    bottom: spacing.xs,
    right: spacing.xs,
    width: 26,
    height: 26,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
