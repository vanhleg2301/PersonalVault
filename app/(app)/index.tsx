import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useVaultStore } from '@/stores/vault'
import { colors, spacing, fontSize, radius } from '@/constants/theme'

type StatCardProps = {
  icon: keyof typeof Ionicons.glyphMap
  label: string
  count: number
  color: string
  onPress: () => void
}

function StatCard({ icon, label, count, color, onPress }: StatCardProps) {
  return (
    <TouchableOpacity style={[styles.statCard, { borderColor: color + '30' }]} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.statIcon, { backgroundColor: color + '20' }]}>
        <Ionicons name={icon} size={22} color={color} />
      </View>
      <Text style={styles.statCount}>{count}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </TouchableOpacity>
  )
}

export default function DashboardScreen() {
  const { accounts, totpEntries, documents } = useVaultStore()

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Vault của bạn</Text>
        <View style={styles.lockBadge}>
          <Ionicons name="lock-closed" size={14} color={colors.success} />
          <Text style={styles.lockText}>Đã mã hóa</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.statsGrid}>
          <StatCard
            icon="key"
            label="Mật khẩu"
            count={accounts.length}
            color={colors.accent}
            onPress={() => router.push('/(app)/vault')}
          />
          <StatCard
            icon="shield-checkmark"
            label="2FA"
            count={totpEntries.length}
            color={colors.success}
            onPress={() => router.push('/(app)/authenticator')}
          />
          <StatCard
            icon="document-text"
            label="Giấy tờ"
            count={documents.length}
            color="#f59e0b"
            onPress={() => router.push('/(app)/documents')}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Bảo mật</Text>
          <View style={styles.securityCard}>
            <View style={styles.securityRow}>
              <Ionicons name="checkmark-circle" size={20} color={colors.success} />
              <Text style={styles.securityText}>Mã hóa AES-256-GCM</Text>
            </View>
            <View style={styles.securityRow}>
              <Ionicons name="checkmark-circle" size={20} color={colors.success} />
              <Text style={styles.securityText}>Lưu trữ hoàn toàn trên thiết bị</Text>
            </View>
            <View style={styles.securityRow}>
              <Ionicons name="checkmark-circle" size={20} color={colors.success} />
              <Text style={styles.securityText}>Khoá tự động sau 30 giây nền</Text>
            </View>
            <View style={styles.securityRow}>
              <Ionicons name="checkmark-circle" size={20} color={colors.success} />
              <Text style={styles.securityText}>PBKDF2 100,000 vòng lặp</Text>
            </View>
          </View>
        </View>

        {accounts.length === 0 && totpEntries.length === 0 && documents.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="shield-outline" size={48} color={colors.textTertiary} />
            <Text style={styles.emptyTitle}>Vault trống</Text>
            <Text style={styles.emptyText}>Bắt đầu thêm mật khẩu, 2FA hoặc giấy tờ để bảo vệ thông tin của bạn.</Text>
          </View>
        )}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.lg,
    paddingTop: 60,
  },
  greeting: {
    color: colors.text,
    fontSize: fontSize.xxl,
    fontWeight: '700',
  },
  lockBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.success + '20',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  lockText: {
    color: colors.success,
    fontSize: fontSize.xs,
    fontWeight: '600',
  },
  scroll: { flex: 1 },
  scrollContent: { padding: spacing.lg, paddingTop: 0, gap: spacing.lg },
  statsGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    alignItems: 'center',
    gap: spacing.xs,
    borderWidth: 1,
  },
  statIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statCount: {
    color: colors.text,
    fontSize: fontSize.xxl,
    fontWeight: '700',
  },
  statLabel: {
    color: colors.textSecondary,
    fontSize: fontSize.xs,
  },
  section: { gap: spacing.sm },
  sectionTitle: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  securityCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.success + '20',
  },
  securityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  securityText: {
    color: colors.text,
    fontSize: fontSize.sm,
  },
  emptyState: {
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xxl,
  },
  emptyTitle: {
    color: colors.textSecondary,
    fontSize: fontSize.lg,
    fontWeight: '600',
  },
  emptyText: {
    color: colors.textTertiary,
    fontSize: fontSize.sm,
    textAlign: 'center',
    lineHeight: 20,
  },
})
