import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { colors, radius, spacing, fontSize } from '@/constants/theme'
import type { AccountEntry } from '@/types'

interface VaultItemProps {
  item: AccountEntry
  onPress: () => void
}

function getInitials(name: string): string {
  return name.slice(0, 2).toUpperCase()
}

function getDomainColor(name: string): string {
  const palette = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ef4444']
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash)
  return palette[Math.abs(hash) % palette.length]
}

export function VaultItem({ item, onPress }: VaultItemProps) {
  const bg = getDomainColor(item.displayName)

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.avatar, { backgroundColor: bg }]}>
        <Text style={styles.initials}>{getInitials(item.displayName)}</Text>
      </View>
      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={1}>{item.displayName}</Text>
        <Text style={styles.username} numberOfLines={1}>{item.username}</Text>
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
  avatar: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: '#fff',
    fontSize: fontSize.md,
    fontWeight: '700',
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
  username: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
  },
})
