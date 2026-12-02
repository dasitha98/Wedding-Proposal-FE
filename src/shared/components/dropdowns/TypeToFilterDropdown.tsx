import { useEffect, useId, useMemo, useState } from "react";
import {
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

interface TypeToFilterDropdownProps {
  label: string;
  placeholder?: string;
  options: readonly string[];
  value: string | null;
  onChange: (value: string | null) => void;
}

/** Dropdown whose main field doubles as the search box — typing in it only filters, a value must still be picked from the list to be saved. */
export function TypeToFilterDropdown({
  label,
  placeholder = "Any",
  options,
  value,
  onChange,
}: TypeToFilterDropdownProps) {
  const id = useId();
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector((state) => state.dropdown.openId === id);
  const setOpenId = (nextId: string | null) => dispatch(openIdChanged(nextId));
  const containerRef = useCenterOnOpen(isOpen);
  const [query, setQuery] = useState("");

  // Reset on every close, so reopening a field that already has a saved value
  // shows the full list again instead of filtering down to just that match.
  useEffect(() => {
    if (!isOpen) setQuery("");
  }, [isOpen]);

  const filteredOptions = useMemo(() => {
    if (!query.trim()) return options;
    const normalized = query.trim().toLowerCase();
    return options.filter((option) =>
      option.toLowerCase().includes(normalized),
    );
  }, [options, query]);

  const handleFocus = () => {
    setQuery("");
    setOpenId(id);
  };

  const handleSelect = (option: string) => {
    onChange(option);
    setQuery("");
    setOpenId(null);
  };

  const handleClear = () => {
    onChange(null);
    setQuery("");
  };

  return (
    // Consumes taps anywhere in this component (including the input) so they never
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
          value={isOpen ? query : value ?? ""}
          onChangeText={setQuery}
          onFocus={handleFocus}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          autoCorrect={false}
        />
        <View style={styles.fieldActions}>
          {value && (
            <Pressable
              onPress={handleClear}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={`Clear ${label}`}
            >
              <Ionicons
                name="close-circle"
                size={18}
                color={colors.textMuted}
              />
            </Pressable>
          )}
          <Ionicons
            name={isOpen ? "chevron-up" : "chevron-down"}
            size={18}
            color={colors.textMuted}
          />
        </View>
      </View>

      {isOpen && (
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
            {filteredOptions.length === 0 && (
              <Text style={styles.emptyLabel}>No matches</Text>
            )}
            {filteredOptions.map((option) => (
              <Pressable
                key={option}
                style={styles.option}
                onPress={() => handleSelect(option)}
                accessibilityRole="button"
              >
                <Text
                  style={[
                    styles.optionLabel,
                    option === value && styles.optionLabelSelected,
                  ]}
                >
                  {option}
                </Text>
                {option === value && (
                  <Ionicons name="checkmark" size={16} color={colors.primary} />
                )}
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
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceMuted,
  },
  input: {
    ...typography.body,
    color: colors.text,
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  fieldActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingRight: spacing.lg,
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
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  optionLabel: {
    ...typography.body,
    color: colors.text,
  },
  optionLabelSelected: {
    color: colors.primaryDark,
    fontWeight: "700",
  },
  emptyLabel: {
    ...typography.body,
    color: colors.textMuted,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
});
