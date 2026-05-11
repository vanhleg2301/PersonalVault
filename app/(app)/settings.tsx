import { useState, useEffect } from 'react'
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useAuthStore } from '@/stores/auth'
import { useVaultStore } from '@/stores/vault'
import { colors, spacing, fontSize, radius } from '@/constants/theme'
import { getVaultMeta } from '@/lib/database'

function SettingRow({
  icon,
  label,
  subtitle,
  onPress,
  danger,
  right,
}: {
  icon: keyof typeof Ionicons.glyphMap
  label: string
  subtitle?: string
  onPress?: () => void
  danger?: boolean
  right?: React.ReactNode
}) {
  return (
    <TouchableOpacity
      style={styles.settingRow}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
      disabled={!onPress && !right}
    >
      <View style={[styles.settingIcon, danger && styles.settingIconDanger]}>
        <Ionicons name={icon} size={20} color={danger ? colors.danger : colors.accent} />
      </View>
      <View style={styles.settingContent}>
        <Text style={[styles.settingLabel, danger && { color: colors.danger }]}>{label}</Text>
        {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
      </View>
      {right ?? (onPress && <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />)}
    </TouchableOpacity>
  )
}

export default function SettingsScreen() {
  const { lockVault, biometricAvailable, encryptionKey, enableBiometric, disableBiometric } = useAuthStore()
  const clearAll = useVaultStore((s) => s.clearAll)
  const [biometricOn, setBiometricOn] = useState(false)
  const [bioLoading, setBioLoading] = useState(false)

  useEffect(() => {
    getVaultMeta().then((meta) => setBiometricOn(!!meta?.biometric_enabled))
  }, [])

  const handleLock = () => {
    lockVault()
    clearAll()
    router.replace('/unlock')
  }

  const handleToggleBiometric = async (value: boolean) => {
    if (!encryptionKey) return
    setBioLoading(true)
    try {
      if (value) {
        await enableBiometric(encryptionKey)
      } else {
        await disableBiometric()
      }
      setBiometricOn(value)
    } catch {
      Alert.alert('Lỗi', 'Không thể thay đổi cài đặt sinh trắc học.')
    } finally {
      setBioLoading(false)
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Cài đặt</Text>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Bảo mật</Text>
          <View style={styles.group}>
            {biometricAvailable && (
              <SettingRow
                icon="finger-print"
                label="Face ID / Touch ID"
                subtitle="Mở khóa bằng sinh trắc học"
                right={
                  <Switch
                    value={biometricOn}
                    onValueChange={handleToggleBiometric}
                    trackColor={{ true: colors.accent }}
                    thumbColor={colors.text}
                    disabled={bioLoading}
                  />
                }
              />
            )}
            <SettingRow
              icon="lock-closed"
              label="Khóa vault ngay"
              onPress={handleLock}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Dữ liệu</Text>
          <View style={styles.group}>
            <SettingRow
              icon="cloud-upload-outline"
              label="Sao lưu & Đồng bộ"
              subtitle="Sắp ra mắt"
              onPress={() => Alert.alert('Sắp ra mắt', 'Tính năng sync đang được phát triển. Dữ liệu của bạn vẫn an toàn trên thiết bị.')}
            />
            <SettingRow
              icon="download-outline"
              label="Xuất dữ liệu"
              subtitle="Export encrypted backup"
              onPress={() => Alert.alert('Sắp ra mắt', 'Tính năng export đang được phát triển.')}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Thông tin</Text>
          <View style={styles.group}>
            <SettingRow
              icon="shield-checkmark-outline"
              label="Mã hóa"
              subtitle="AES-256-GCM + PBKDF2"
            />
            <SettingRow
              icon="server-outline"
              label="Lưu trữ"
              subtitle="100% trên thiết bị, không cloud"
            />
            <SettingRow
              icon="code-slash-outline"
              label="Phiên bản"
              subtitle="1.0.0"
            />
          </View>
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: {
    padding: spacing.lg,
    paddingTop: 60,
  },
  title: { color: colors.text, fontSize: fontSize.xxl, fontWeight: '700' },
  scroll: { flex: 1 },
  content: { padding: spacing.lg, paddingTop: 0, gap: spacing.lg },
  section: { gap: spacing.sm },
  sectionTitle: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginLeft: spacing.xs,
  },
  group: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    gap: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.accent + '20',
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingIconDanger: {
    backgroundColor: colors.danger + '20',
  },
  settingContent: { flex: 1, gap: 2 },
  settingLabel: { color: colors.text, fontSize: fontSize.md },
  settingSubtitle: { color: colors.textSecondary, fontSize: fontSize.sm },
})
