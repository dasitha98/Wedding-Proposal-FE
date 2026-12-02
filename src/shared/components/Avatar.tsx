import { Image, StyleSheet, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { colors } from '../theme';

interface AvatarProps {
  uri?: string | null;
  size?: number;
}

export function Avatar({ uri, size = 48 }: AvatarProps) {
  const dimensionStyle = { width: size, height: size, borderRadius: size / 2 };

  if (uri) {
    return <Image source={{ uri }} style={[styles.image, dimensionStyle]} />;
  }

  return (
    <View style={[styles.placeholder, dimensionStyle]}>
      <Ionicons name="person" size={size * 0.5} color={colors.textMuted} />
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    backgroundColor: colors.surfaceMuted,
  },
  placeholder: {
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
