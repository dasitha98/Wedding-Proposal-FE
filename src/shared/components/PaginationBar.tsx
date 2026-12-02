import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import { colors, radii, spacing, typography } from '../theme';

interface PaginationBarProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

type PageItem = number | 'ellipsis';

const SIBLING_COUNT = 1;

function getPageItems(page: number, totalPages: number): PageItem[] {
  if (totalPages <= 1) {
    return [1];
  }

  const items: PageItem[] = [1];
  const start = Math.max(2, page - SIBLING_COUNT);
  const end = Math.min(totalPages - 1, page + SIBLING_COUNT);

  if (start > 2) {
    items.push('ellipsis');
  }
  for (let i = start; i <= end; i += 1) {
    items.push(i);
  }
  if (end < totalPages - 1) {
    items.push('ellipsis');
  }
  items.push(totalPages);

  return items;
}

export function PaginationBar({ page, totalPages, onPageChange }: PaginationBarProps) {
  const { t } = useTranslation();
  if (totalPages <= 1) {
    return null;
  }

  const pageItems = getPageItems(page, totalPages);
  const isFirstPage = page === 1;
  const isLastPage = page === totalPages;

  return (
    <View style={styles.container}>
      <Pressable
        onPress={() => onPageChange(page - 1)}
        disabled={isFirstPage}
        style={[styles.navButton, isFirstPage && styles.navButtonDisabled]}
        accessibilityRole="button"
        accessibilityLabel={t('common.pagination.previousPage')}
        accessibilityState={{ disabled: isFirstPage }}
      >
        <Ionicons name="chevron-back" size={18} color={isFirstPage ? colors.textMuted : colors.primaryDark} />
      </Pressable>

      <View style={styles.pages}>
        {pageItems.map((item, index) =>
          item === 'ellipsis' ? (
            <Text key={`ellipsis-${index}`} style={styles.ellipsis}>
              …
            </Text>
          ) : (
            <Pressable
              key={item}
              onPress={() => onPageChange(item)}
              style={[styles.pageButton, item === page && styles.pageButtonActive]}
              accessibilityRole="button"
              accessibilityLabel={t('common.pagination.pageOf', { page: item, total: totalPages })}
              accessibilityState={{ selected: item === page }}
            >
              <Text style={[styles.pageLabel, item === page && styles.pageLabelActive]}>{item}</Text>
            </Pressable>
          )
        )}
      </View>

      <Pressable
        onPress={() => onPageChange(page + 1)}
        disabled={isLastPage}
        style={[styles.navButton, isLastPage && styles.navButtonDisabled]}
        accessibilityRole="button"
        accessibilityLabel={t('common.pagination.nextPage')}
        accessibilityState={{ disabled: isLastPage }}
      >
        <Ionicons
          name="chevron-forward"
          size={18}
          color={isLastPage ? colors.textMuted : colors.primaryDark}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.lg,
    backgroundColor: 'transparent',
  },
  pages: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  navButton: {
    width: 34,
    height: 34,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  navButtonDisabled: {
    opacity: 0.5,
  },
  pageButton: {
    minWidth: 34,
    height: 34,
    paddingHorizontal: spacing.xs,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  pageButtonActive: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.primary,
  },
  pageLabel: {
    ...typography.bodyStrong,
    color: colors.text,
  },
  pageLabelActive: {
    color: colors.primaryDark,
  },
  ellipsis: {
    ...typography.body,
    color: colors.textMuted,
    width: 20,
    textAlign: 'center',
  },
});
