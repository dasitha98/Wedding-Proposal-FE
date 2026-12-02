import { useId } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

import { colors, radii, spacing, typography } from "../theme";
import { useCenterOnOpen } from "../hooks/useCenterOnOpen";
import { openIdChanged } from "../state/dropdownSlice";
import { useAppDispatch, useAppSelector } from "../../app/store/hooks";

interface MultiSelectOption<T extends string> {
  label: string;
  value: T;
}

interface MultiSelectDropdownProps<T extends string> {
  label: string;
  placeholder?: string;
  options: ReadonlyArray<MultiSelectOption<T>>;
  selected: T[];
  onChange: (next: T[]) => void;
}

export function MultiSelectDropdown<T extends string>({
  label,
  placeholder = "Any",
  options,
  selected,
  onChange,
}: MultiSelectDropdownProps<T>) {
  const id = useId();
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector((state) => state.dropdown.openId === id);
  const setOpenId = (nextId: string | null) => dispatch(openIdChanged(nextId));
  const containerRef = useCenterOnOpen(isOpen);

  const summary =
    selected.length === 0
      ? placeholder
      : options
          .filter((option) => selected.includes(option.value))
          .map((option) => option.label)
          .join(", ");

  const toggleOption = (value: T) => {
    onChange(
      selected.includes(value)
        ? selected.filter((item) => item !== value)
        : [...selected, value],
    );
  };

  return (
    // Consumes taps anywhere in this component so they never bubble up to the app-level
    // backdrop that closes open dropdowns on an outside tap.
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
          {summary}
        </Text>
        <Ionicons
          name={isOpen ? "chevron-up" : "chevron-down"}
          size={18}
          color={colors.textMuted}
        />
      </Pressable>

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
              const isSelected = selected.includes(option.value);
              return (
                <Pressable
                  key={option.value}
                  style={styles.option}
                  onPress={() => toggleOption(option.value)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: isSelected }}
                >
                  <Text
                    style={[
                      styles.optionLabel,
                      isSelected && styles.optionLabelSelected,
                    ]}
                  >
                    {option.label}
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
});
