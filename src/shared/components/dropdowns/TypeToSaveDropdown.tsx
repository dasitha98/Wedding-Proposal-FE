import { useEffect, useId, useMemo, useState } from "react";
import {
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

import { colors, radii, spacing, typography } from "../../theme";
import { useCenterOnOpen } from "../../hooks/useCenterOnOpen";
import { openIdChanged } from "../../state/dropdownSlice";
import { useAppDispatch, useAppSelector } from "../../../app/store/hooks";

interface TypeToSaveDropdownProps {
  label: string;
  placeholder?: string;
  options: readonly string[];
  value: string;
  onChangeText: (value: string) => void;
}

/** Dropdown with free typing: pick a suggestion or type a value that isn't listed — whatever is typed is saved as-is. */
export function TypeToSaveDropdown({
  label,
  placeholder,
  options,
  value,
  onChangeText,
}: TypeToSaveDropdownProps) {
  const id = useId();
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector((state) => state.dropdown.openId === id);
  const setOpenId = (nextId: string | null) => dispatch(openIdChanged(nextId));
  const containerRef = useCenterOnOpen(isOpen);
  // Tracks what narrows the suggestion list; reset on every close so reopening a field
  // that already has a saved value shows the full list again, not just that one match.
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!isOpen) setQuery("");
  }, [isOpen]);

  const suggestions = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return options;
    return options.filter((option) => option.toLowerCase().startsWith(normalized));
  }, [options, query]);

  const showPanel = isOpen && suggestions.length > 0;

  const handleFocus = () => {
    setQuery("");
    setOpenId(id);
  };

  const handleChangeText = (text: string) => {
    onChangeText(text);
    setQuery(text);
  };

  const handleSelect = (option: string) => {
    onChangeText(option);
    setOpenId(null);
    Keyboard.dismiss();
  };

  return (
    // Consumes taps anywhere in this component (including the text input) so they never
    // bubble up to the app-level backdrop that closes open dropdowns on an outside tap.
    <Pressable
      ref={containerRef}
      style={styles.container}
      onPress={(event) => {
        event.stopPropagation();
      }}
    >
      <Text style={styles.label}>{label}</Text>

      <View style={styles.inputWrapper}>
        <TextInput
          value={value}
          onChangeText={handleChangeText}
          onFocus={handleFocus}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          autoCorrect={false}
        />
        <Ionicons
          name={isOpen ? "chevron-up" : "chevron-down"}
          size={18}
          color={colors.textMuted}
          style={styles.inputIcon}
        />
      </View>

      {showPanel && (
        <Animated.View
          entering={FadeIn.duration(150)}
          exiting={FadeOut.duration(120)}
          style={styles.panel}
        >
          <ScrollView
            style={styles.optionList}
            nestedScrollEnabled
            keyboardShouldPersistTaps="handled"
          >
            {suggestions.map((option) => (
              <Pressable
                key={option}
                style={styles.option}
                onPress={() => handleSelect(option)}
                accessibilityRole="button"
              >
                <Text style={styles.optionLabel}>{option}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </Animated.View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  label: {
    ...typography.bodyStrong,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  inputWrapper: {
    justifyContent: "center",
  },
  input: {
    ...typography.body,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.lg,
    paddingRight: spacing.xl2,
    paddingVertical: spacing.md,
    backgroundColor: colors.surfaceMuted,
  },
  inputIcon: {
    position: "absolute",
    right: spacing.lg,
  },
  panel: {
    marginTop: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.sm,
    backgroundColor: colors.surface,
    overflow: "hidden",
  },
  optionList: {
    maxHeight: 220,
  },
  option: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  optionLabel: {
    ...typography.body,
    color: colors.text,
  },
});
