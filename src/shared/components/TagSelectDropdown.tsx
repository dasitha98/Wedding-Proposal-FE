import { useId, useMemo, useState } from "react";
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

import { colors, radii, spacing, typography } from "../theme";
import { useCenterOnOpen } from "../hooks/useCenterOnOpen";
import { openIdChanged } from "../state/dropdownSlice";
import { useAppDispatch, useAppSelector } from "../../app/store/hooks";
import { Chip } from "./Chip";

interface TagSelectDropdownProps {
  label: string;
  placeholder?: string;
  suggestions: readonly string[];
  selected: string[];
  onChange: (next: string[]) => void;
}

export function TagSelectDropdown({
  label,
  placeholder = "Select or add your own",
  suggestions,
  selected,
  onChange,
}: TagSelectDropdownProps) {
  const id = useId();
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector((state) => state.dropdown.openId === id);
  const setOpenId = (nextId: string | null) => dispatch(openIdChanged(nextId));
  const containerRef = useCenterOnOpen(isOpen);
  const [customText, setCustomText] = useState("");

  const options = useMemo(() => {
    const extras = selected.filter((value) => !suggestions.includes(value));
    return [...suggestions, ...extras];
  }, [suggestions, selected]);

  const toggleOption = (value: string) => {
    onChange(
      selected.includes(value)
        ? selected.filter((item) => item !== value)
        : [...selected, value],
    );
  };

  const handleAddCustom = () => {
    const trimmed = customText.trim();
    if (!trimmed || selected.includes(trimmed)) {
      setCustomText("");
      return;
    }
    onChange([...selected, trimmed]);
    setCustomText("");
  };

  return (
    // Consumes taps anywhere in this component (including the "add your own" box) so they
    // never bubble up to the app-level backdrop that closes open dropdowns on an outside tap.
    <Pressable
      ref={containerRef}
      style={styles.container}
      onPress={(event) => {
        event.stopPropagation();
      }}
    >
      <Text style={styles.label}>{label}</Text>

      <Pressable
        style={styles.field}
        onPress={() => setOpenId(isOpen ? null : id)}
        accessibilityRole="button"
      >
        <Text
          style={[
            styles.fieldValue,
            selected.length === 0 && styles.fieldPlaceholder,
          ]}
          numberOfLines={1}
        >
          {selected.length === 0 ? placeholder : selected.join(", ")}
        </Text>
        <Ionicons
          name={isOpen ? "chevron-up" : "chevron-down"}
          size={18}
          color={colors.textMuted}
        />
      </Pressable>

      {selected.length > 0 && (
        <View style={styles.chipRow}>
          {selected.map((value) => (
            <Chip
              key={value}
              label={value}
              selected
              onPress={() => toggleOption(value)}
            />
          ))}
        </View>
      )}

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
            {options.map((option) => {
              const isSelected = selected.includes(option);
              return (
                <Pressable
                  key={option}
                  style={styles.option}
                  onPress={() => toggleOption(option)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: isSelected }}
                >
                  <Text
                    style={[
                      styles.optionLabel,
                      isSelected && styles.optionLabelSelected,
                    ]}
                  >
                    {option}
                  </Text>
                  <Ionicons
                    name={isSelected ? "checkbox" : "square-outline"}
                    size={18}
                    color={isSelected ? colors.primary : colors.textMuted}
                  />
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={styles.addRow}>
            <TextInput
              value={customText}
              onChangeText={setCustomText}
              placeholder="Add your own"
              placeholderTextColor={colors.textMuted}
              style={styles.addInput}
              onSubmitEditing={handleAddCustom}
              returnKeyType="done"
            />
            <Pressable
              style={styles.addButton}
              onPress={handleAddCustom}
              accessibilityRole="button"
              accessibilityLabel="Add"
            >
              <Ionicons name="add" size={20} color={colors.onPrimary} />
            </Pressable>
          </View>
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
  field: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surfaceMuted,
  },
  fieldValue: {
    ...typography.body,
    color: colors.text,
    flex: 1,
    marginRight: spacing.sm,
  },
  fieldPlaceholder: {
    color: colors.textMuted,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginTop: spacing.sm,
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
  addRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    padding: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  addInput: {
    ...typography.body,
    flex: 1,
    color: colors.text,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceMuted,
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
});
