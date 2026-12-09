import { useCallback } from 'react';
import { Alert } from 'react-native';

import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { useTranslation } from 'react-i18next';

import type { SlipFile } from '../../data/api/subscriptionApi';

export type SlipSource = 'camera' | 'gallery' | 'document';

const DEFAULT_ACCEPTED = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
const DEFAULT_MAX_BYTES = 5 * 1024 * 1024;

interface SlipLimits {
  maxBytes?: number | null;
  acceptedTypes?: string[] | null;
}

/** What was picked, plus its size when the platform reports one (for an early size check). */
interface PickedAsset {
  uri: string;
  name: string | null | undefined;
  mimeType: string | null | undefined;
  size: number | null | undefined;
}

function guessMimeType(name: string): string {
  const extension = name.split('.').pop()?.toLowerCase();
  if (extension === 'png') return 'image/png';
  if (extension === 'webp') return 'image/webp';
  if (extension === 'pdf') return 'application/pdf';
  return 'image/jpeg';
}

/**
 * Lets the member photograph a slip, pick one from the gallery, or choose a PDF (e.g. an
 * online-banking receipt). Checks the limits the backend advertises before uploading, so a
 * wrong file is caught instantly; the server re-checks the real file type either way.
 */
export function useSlipPicker({ maxBytes, acceptedTypes }: SlipLimits) {
  const { t } = useTranslation();
  const limit = maxBytes ?? DEFAULT_MAX_BYTES;
  const accepted = acceptedTypes ?? DEFAULT_ACCEPTED;

  const toSlip = useCallback(
    (asset: PickedAsset): SlipFile | null => {
      const name = asset.name || asset.uri.split('/').pop() || 'slip.jpg';
      const mimeType = asset.mimeType || guessMimeType(name);
      if (!accepted.includes(mimeType)) {
        Alert.alert(t('subscription.checkout.slip.errorTitle'), t('subscription.checkout.slip.errorType'));
        return null;
      }
      if (asset.size != null && asset.size > limit) {
        Alert.alert(
          t('subscription.checkout.slip.errorTitle'),
          t('subscription.checkout.slip.errorSize', { size: Math.round(limit / (1024 * 1024)) })
        );
        return null;
      }
      return { uri: asset.uri, name, mimeType };
    },
    [accepted, limit, t]
  );

  const pick = useCallback(
    async (source: SlipSource): Promise<SlipFile | null> => {
      try {
        if (source === 'document') {
          const result = await DocumentPicker.getDocumentAsync({
            type: accepted,
            copyToCacheDirectory: true,
            multiple: false,
          });
          if (result.canceled || result.assets.length === 0) return null;
          const doc = result.assets[0];
          return toSlip({ uri: doc.uri, name: doc.name, mimeType: doc.mimeType, size: doc.size });
        }

        const permission =
          source === 'camera'
            ? await ImagePicker.requestCameraPermissionsAsync()
            : await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          Alert.alert(
            t('subscription.checkout.slip.permissionTitle'),
            t(source === 'camera' ? 'subscription.checkout.slip.permissionCamera' : 'subscription.checkout.slip.permissionGallery')
          );
          return null;
        }

        const options: ImagePicker.ImagePickerOptions = {
          mediaTypes: ['images'],
          quality: 0.85,
          // iOS hands back HEIC by default; ask for a JPEG the server accepts.
          preferredAssetRepresentationMode: ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible,
        };
        const result =
          source === 'camera' ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
        if (result.canceled || result.assets.length === 0) return null;
        const image = result.assets[0];
        return toSlip({ uri: image.uri, name: image.fileName, mimeType: image.mimeType, size: image.fileSize });
      } catch (error) {
        console.warn('Slip picker failed', error);
        Alert.alert(t('subscription.checkout.slip.errorTitle'), t('subscription.checkout.slip.errorPick'));
        return null;
      }
    },
    [accepted, t, toSlip]
  );

  return { pick, maxMegabytes: Math.round(limit / (1024 * 1024)) };
}
