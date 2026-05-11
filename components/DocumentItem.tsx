import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { colors, radius, spacing, fontSize } from '@/constants/theme'
import { DOCUMENT_CATEGORY_LABELS } from '@/types'
import type { DocumentEntry } from '@/types'

const CATEGORY_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  id_card: 'card-outline',
  passport: 'book-outline',
  bank_card: 'wallet-outline',
  insurance: 'shield-checkmark-outline',
  driver_license: 'car-outline',
  other: 'document-outline',
}

const CATEGORY_COLORS: Record<string, string> = {
  id_card: '#6366f1',
  passport: '#3b82f6',
  bank_card: '#f59e0b',
  insurance: '#10b981',
  driver_license: '#ec4899',
  other: '#8e8e93',
}

interface DocumentItemProps {
  item: DocumentEntry
  onPress: () => void
}

export function DocumentItem({ item, onPress }: DocumentItemProps) {
  const color = CATEGORY_COLORS[item.category] ?? colors.textSecondary
  const icon = CATEGORY_ICONS[item.category] ?? 'document-outline'

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.icon, { backgroundColor: color + '20' }]}>
        <Ionicons name={icon} size={22} color={color} />
      </View>
      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={1}>{item.displayName}</Text>
        <Text style={styles.category}>{DOCUMENT_CATEGORY_LABELS[item.category]}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    gap: spacing.md,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    gap: 2,
  },
  name: {
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  category: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
  },
})
