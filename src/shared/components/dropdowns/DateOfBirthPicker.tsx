import { useId, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

import { colors, radii, spacing, typography } from "../../theme";
import { useCenterOnOpen } from "../../hooks/useCenterOnOpen";
import { openIdChanged } from "../../state/dropdownSlice";
import { useAppDispatch, useAppSelector } from "../../../app/store/hooks";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const WEEKDAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];

interface DateOfBirthPickerProps {
  label: string;
  /** Privacy-aware format, e.g. "1997-08-**" — day is always masked, never stored. */
  value: string;
  onChange: (value: string) => void;
}

function parseMaskedValue(value: string): { year: number; month: number } | null {
  const match = /^(\d{4})-(\d{2})-\*\*$/.exec(value);
  if (!match) return null;
  const year = Number.parseInt(match[1], 10);
  const month = Number.parseInt(match[2], 10) - 1;
  if (Number.isNaN(year) || Number.isNaN(month) || month < 0 || month > 11) return null;
  return { year, month };
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function firstWeekdayOfMonth(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

/** Calendar dropdown for picking a date of birth. The selected day is masked before it ever reaches form state. */
export function DateOfBirthPicker({ label, value, onChange }: DateOfBirthPickerProps) {
  const id = useId();
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector((state) => state.dropdown.openId === id);
  const setOpenId = (nextId: string | null) => dispatch(openIdChanged(nextId));
  const containerRef = useCenterOnOpen(isOpen);

  const parsed = parseMaskedValue(value);
  const currentYear = new Date().getFullYear();
  const defaultYear = currentYear - 25;
  const [viewYear, setViewYear] = useState(parsed?.year ?? defaultYear);
  const [viewMonth, setViewMonth] = useState(parsed?.month ?? 0);
  const [isPickingYear, setIsPickingYear] = useState(false);

  const years = useMemo(() => {
    const list: number[] = [];
    for (let year = currentYear; year >= currentYear - 100; year -= 1) {
      list.push(year);
    }
    return list;
  }, [currentYear]);

  const handleToggle = () => {
    const current = parseMaskedValue(value);
    setViewYear(current?.year ?? defaultYear);
    setViewMonth(current?.month ?? 0);
    setIsPickingYear(false);
    setOpenId(isOpen ? null : id);
  };

  const handleSelectYear = (year: number) => {
    setViewYear(year);
    setIsPickingYear(false);
  };

  const changeMonth = (delta: number) => {
    let nextMonth = viewMonth + delta;
    let nextYear = viewYear;
    if (nextMonth < 0) {
      nextMonth = 11;
      nextYear -= 1;
    } else if (nextMonth > 11) {
      nextMonth = 0;
      nextYear += 1;
    }
    setViewMonth(nextMonth);
    setViewYear(nextYear);
  };

  const handleSelectDay = () => {
    onChange(`${viewYear}-${pad2(viewMonth + 1)}-**`);
    setOpenId(null);
  };

  const dayCells = useMemo(() => {
    const total = daysInMonth(viewYear, viewMonth);
    const offset = firstWeekdayOfMonth(viewYear, viewMonth);
    const cells: Array<number | null> = Array.from({ length: offset }, () => null);
    for (let day = 1; day <= total; day += 1) {
      cells.push(day);
    }
    return cells;
  }, [viewYear, viewMonth]);

  const displayLabel = parsed ? `${MONTH_NAMES[parsed.month]} ${parsed.year}` : "";

  return (
    // Consumes taps anywhere in this component so they never bubble up to the app-level
    // backdrop that closes open dropdowns on an outside tap.
    <Pressable ref={containerRef} style={styles.container} onPress={(event) => event.stopPropagation()}>
      <Text style={styles.label}>{label}</Text>

      <Pressable style={styles.field} onPress={handleToggle} accessibilityRole="button">
        <Text style={[styles.fieldValue, !displayLabel && styles.fieldPlaceholder]} numberOfLines={1}>
          {displayLabel || "Select your birthday"}
        </Text>
        <Ionicons name="calendar-outline" size={18} color={colors.textMuted} />
      </Pressable>

      {isOpen && isPickingYear && (
        <Animated.View entering={FadeIn.duration(150)} exiting={FadeOut.duration(120)} style={styles.panel}>
          <View style={styles.header}>
            <Pressable onPress={() => setIsPickingYear(false)} hitSlop={8} accessibilityLabel="Back to calendar">
              <Ionicons name="chevron-back" size={20} color={colors.text} />
            </Pressable>
            <Text style={styles.headerLabel}>Select Year</Text>
            <View style={styles.headerSpacer} />
          </View>

          <ScrollView style={styles.yearList} nestedScrollEnabled keyboardShouldPersistTaps="handled">
            <View style={styles.yearGrid}>
              {years.map((year) => {
                const isSelected = year === viewYear;
                return (
                  <Pressable
                    key={year}
                    style={[styles.yearCell, isSelected && styles.yearCellSelected]}
                    onPress={() => handleSelectYear(year)}
                    accessibilityRole="button"
                  >
                    <Text style={[styles.yearLabel, isSelected && styles.yearLabelSelected]}>{year}</Text>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
        </Animated.View>
      )}

      {isOpen && !isPickingYear && (
        <Animated.View entering={FadeIn.duration(150)} exiting={FadeOut.duration(120)} style={styles.panel}>
          <View style={styles.header}>
            <Pressable onPress={() => changeMonth(-1)} hitSlop={8} accessibilityLabel="Previous month">
              <Ionicons name="chevron-back" size={20} color={colors.text} />
            </Pressable>
            <Pressable
              style={styles.yearTrigger}
              onPress={() => setIsPickingYear(true)}
              accessibilityRole="button"
              accessibilityLabel="Choose year"
            >
              <Text style={styles.headerLabel}>
                {MONTH_NAMES[viewMonth]} {viewYear}
              </Text>
              <Ionicons name="chevron-down" size={14} color={colors.textMuted} />
            </Pressable>
            <Pressable onPress={() => changeMonth(1)} hitSlop={8} accessibilityLabel="Next month">
              <Ionicons name="chevron-forward" size={20} color={colors.text} />
            </Pressable>
          </View>

          <View style={styles.weekdayRow}>
            {WEEKDAY_LABELS.map((weekday, index) => (
              <Text key={`${weekday}-${index}`} style={styles.weekdayLabel}>
                {weekday}
              </Text>
            ))}
          </View>

          <View style={styles.dayGrid}>
            {dayCells.map((day, index) => (
              <Pressable
                key={index}
                style={styles.dayCell}
                disabled={day === null}
                onPress={() => day !== null && handleSelectDay()}
                accessibilityRole={day !== null ? "button" : undefined}
              >
                {day !== null && <Text style={styles.dayLabel}>{day}</Text>}
              </Pressable>
            ))}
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
    padding: spacing.md,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.sm,
  },
  headerLabel: {
    ...typography.bodyStrong,
    color: colors.text,
  },
  headerSpacer: {
    width: 20,
  },
  yearTrigger: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  yearList: {
    maxHeight: 240,
  },
  yearGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  yearCell: {
    width: "25%",
    paddingVertical: spacing.md,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.sm,
  },
  yearCellSelected: {
    backgroundColor: colors.primary,
  },
  yearLabel: {
    ...typography.body,
    color: colors.text,
  },
  yearLabelSelected: {
    color: colors.onPrimary,
    fontWeight: "700",
  },
  weekdayRow: {
    flexDirection: "row",
  },
  weekdayLabel: {
    ...typography.caption,
    color: colors.textMuted,
    flex: 1,
    textAlign: "center",
  },
  dayGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  dayCell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  dayLabel: {
    ...typography.body,
    color: colors.text,
  },
});
