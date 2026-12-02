import { useId } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

import { colors, radii, spacing, typography } from "../../theme";
import { useCenterOnOpen } from "../../hooks/useCenterOnOpen";
import { openIdChanged } from "../../state/dropdownSlice";
import { useAppDispatch, useAppSelector } from "../../../app/store/hooks";

interface DropdownOption<T extends string> {
  label: string;
  value: T;
}

interface DropdownProps<T extends string> {
  label: string;
  options: ReadonlyArray<DropdownOption<T>>;
  value: T;
  onChange: (value: T) => void;
}

/** Plain select-from-list dropdown. No typing, no custom values — pick one of the given options. */
export function Dropdown<T extends string>({
  label,
  options,
  value,
  onChange,
}: DropdownProps<T>) {
  const id = useId();
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector((state) => state.dropdown.openId === id);
  const setOpenId = (nextId: string | null) => dispatch(openIdChanged(nextId));
  const containerRef = useCenterOnOpen(isOpen);
  const selectedLabel =
    options.find((option) => option.value === value)?.label ?? "";

  const handleSelect = (option: T) => {
    onChange(option);
    setOpenId(null);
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
        <Text style={styles.fieldValue} numberOfLines={1}>
          {selectedLabel}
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
          {options.map((option) => (
            <Pressable
              key={option.value}
              style={styles.option}
              onPress={() => handleSelect(option.value)}
              accessibilityRole="button"
            >
              <Text
                style={[
                  styles.optionLabel,
                  option.value === value && styles.optionLabelSelected,
                ]}
              >
                {option.label}
              </Text>
              {option.value === value && (
                <Ionicons name="checkmark" size={16} color={colors.primary} />
              )}
            </Pressable>
          ))}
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
  },
  panel: {
    marginTop: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.sm,
    backgroundColor: colors.surface,
    overflow: "hidden",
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
