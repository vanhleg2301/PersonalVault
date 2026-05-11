import { useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useVaultStore } from '@/stores/vault'
import { useAuthStore } from '@/stores/auth'
import { parseOtpAuthUri } from '@/lib/totp'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { colors, spacing, fontSize, radius } from '@/constants/theme'

export default function AddTotpScreen() {
  const addTotp = useVaultStore((s) => s.addTotp)
  const encryptionKey = useAuthStore((s) => s.encryptionKey)
  const [issuer, setIssuer] = useState('')
  const [account, setAccount] = useState('')
  const [secret, setSecret] = useState('')
  const [uriInput, setUriInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({ issuer: '', account: '', secret: '' })

  const parseUri = () => {
    const parsed = parseOtpAuthUri(uriInput.trim())
    if (parsed.secret) {
      setIssuer(parsed.issuer ?? '')
      setAccount(parsed.account ?? '')
      setSecret(parsed.secret)
      setUriInput('')
      Alert.alert('Thành công', 'Đã điền thông tin từ URI.')
    } else {
      Alert.alert('Lỗi', 'URI không hợp lệ. Định dạng: otpauth://totp/...')
    }
  }

  const validate = () => {
    const e = { issuer: '', account: '', secret: '' }
    if (!issuer.trim()) e.issuer = 'Bắt buộc'
    if (!account.trim()) e.account = 'Bắt buộc'
    if (!secret.trim()) e.secret = 'Bắt buộc'
    else if (!/^[A-Z2-7]+=*$/i.test(secret.trim())) e.secret = 'Mã secret không hợp lệ (Base32)'
    setErrors(e)
    return !e.issuer && !e.account && !e.secret
  }

  const handleSave = async () => {
    if (!validate() || !encryptionKey) return
    setLoading(true)
    try {
      await addTotp({
        displayName: issuer,
        issuer,
        account,
        secret: secret.toUpperCase().replace(/\s/g, ''),
        algorithm: 'SHA1',
        digits: 6,
        period: 30,
      }, encryptionKey)
      router.back()
    } catch {
      Alert.alert('Lỗi', 'Không thể lưu. Vui lòng thử lại.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="close" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Thêm 2FA</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.uriSection}>
          <Text style={styles.sectionLabel}>Nhập từ URI (tuỳ chọn)</Text>
          <View style={styles.uriRow}>
            <Input
              placeholder="otpauth://totp/..."
              value={uriInput}
              onChangeText={setUriInput}
              style={styles.uriInput}
            />
            <TouchableOpacity
              style={[styles.parseBtn, !uriInput && styles.parseBtnDisabled]}
              onPress={parseUri}
              disabled={!uriInput}
            >
              <Ionicons name="arrow-forward" size={20} color={colors.text} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>hoặc nhập thủ công</Text>
          <View style={styles.dividerLine} />
        </View>

        <Input
          label="Dịch vụ"
          placeholder="VD: Google, GitHub..."
          value={issuer}
          onChangeText={setIssuer}
          error={errors.issuer}
        />
        <Input
          label="Tài khoản / Email"
          placeholder="user@example.com"
          value={account}
          onChangeText={setAccount}
          keyboardType="email-address"
          error={errors.account}
        />
        <Input
          label="Mã secret (Base32)"
          placeholder="JBSWY3DPEHPK3PXP"
          value={secret}
          onChangeText={(v) => setSecret(v.toUpperCase().replace(/\s/g, ''))}
          autoCapitalize="characters"
          error={errors.secret}
        />

        <Button label="Thêm 2FA" onPress={handleSave} loading={loading} />
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.lg,
    paddingTop: 60,
  },
  title: { color: colors.text, fontSize: fontSize.lg, fontWeight: '600' },
  scroll: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.md },
  uriSection: { gap: spacing.sm },
  sectionLabel: { color: colors.textSecondary, fontSize: fontSize.sm },
  uriRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  uriInput: { flex: 1 },
  parseBtn: {
    width: 48,
    height: 48,
    backgroundColor: colors.accent,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  parseBtnDisabled: { opacity: 0.4 },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginVertical: spacing.xs,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerText: { color: colors.textTertiary, fontSize: fontSize.sm },
})
