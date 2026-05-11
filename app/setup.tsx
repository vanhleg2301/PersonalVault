import { useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Switch,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useAuthStore } from '@/stores/auth'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { colors, spacing, fontSize, radius } from '@/constants/theme'

export default function SetupScreen() {
  const { setupVault, biometricAvailable } = useAuthStore()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [enableBiometric, setEnableBiometric] = useState(true)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({ password: '', confirm: '' })

  const validate = () => {
    const e = { password: '', confirm: '' }
    if (password.length < 8) e.password = 'Mật khẩu tối thiểu 8 ký tự'
    if (password !== confirm) e.confirm = 'Mật khẩu không khớp'
    setErrors(e)
    return !e.password && !e.confirm
  }

  const handleCreate = async () => {
    if (!validate()) return
    setLoading(true)
    try {
      await setupVault(password, enableBiometric && biometricAvailable)
      router.replace('/(app)')
    } catch (e) {
      Alert.alert('Lỗi', 'Không thể tạo vault. Vui lòng thử lại.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.hero}>
          <View style={styles.iconWrap}>
            <Ionicons name="shield-checkmark" size={48} color={colors.accent} />
          </View>
          <Text style={styles.title}>Tạo Vault</Text>
          <Text style={styles.subtitle}>
            Đặt mật khẩu chủ để bảo vệ toàn bộ dữ liệu của bạn.{'\n'}
            Mật khẩu này không thể khôi phục nếu bạn quên.
          </Text>
        </View>

        <View style={styles.form}>
          <Input
            label="Mật khẩu chủ"
            placeholder="Tối thiểu 8 ký tự"
            value={password}
            onChangeText={setPassword}
            secure
            error={errors.password}
          />
          <Input
            label="Xác nhận mật khẩu"
            placeholder="Nhập lại mật khẩu"
            value={confirm}
            onChangeText={setConfirm}
            secure
            error={errors.confirm}
          />

          {biometricAvailable && (
            <View style={styles.biometricRow}>
              <View style={styles.biometricText}>
                <Ionicons name="finger-print" size={20} color={colors.accent} />
                <Text style={styles.biometricLabel}>Bật Face ID / Touch ID</Text>
              </View>
              <Switch
                value={enableBiometric}
                onValueChange={setEnableBiometric}
                trackColor={{ true: colors.accent }}
                thumbColor={colors.text}
              />
            </View>
          )}

          <Button label="Tạo Vault" onPress={handleCreate} loading={loading} />
        </View>

        <View style={styles.warning}>
          <Ionicons name="warning-outline" size={16} color={colors.warning} />
          <Text style={styles.warningText}>
            Dữ liệu mã hóa AES-256 và chỉ lưu trên thiết bị. Anthropic không thể truy cập.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  scroll: { flex: 1 },
  content: {
    padding: spacing.lg,
    paddingTop: 80,
    gap: spacing.xl,
  },
  hero: {
    alignItems: 'center',
    gap: spacing.md,
  },
  iconWrap: {
    width: 88,
    height: 88,
    borderRadius: radius.full,
    backgroundColor: colors.accent + '20',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: colors.text,
    fontSize: fontSize.xxxl,
    fontWeight: '700',
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    textAlign: 'center',
    lineHeight: 20,
  },
  form: {
    gap: spacing.md,
  },
  biometricRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  biometricText: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  biometricLabel: {
    color: colors.text,
    fontSize: fontSize.md,
  },
  warning: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.warning + '10',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.warning + '30',
  },
  warningText: {
    flex: 1,
    color: colors.warning,
    fontSize: fontSize.xs,
    lineHeight: 18,
  },
})
