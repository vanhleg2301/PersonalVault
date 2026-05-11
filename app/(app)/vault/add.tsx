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
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { colors, spacing, fontSize } from '@/constants/theme'

function generatePassword(length = 20): string {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*'
  const arr = new Uint8Array(length)
  crypto.getRandomValues(arr)
  return Array.from(arr).map((b) => chars[b % chars.length]).join('')
}

export default function AddAccountScreen() {
  const addAccount = useVaultStore((s) => s.addAccount)
  const encryptionKey = useAuthStore((s) => s.encryptionKey)
  const [displayName, setDisplayName] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [url, setUrl] = useState('')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({ displayName: '', username: '', password: '' })

  const validate = () => {
    const e = { displayName: '', username: '', password: '' }
    if (!displayName.trim()) e.displayName = 'Bắt buộc'
    if (!username.trim()) e.username = 'Bắt buộc'
    if (!password.trim()) e.password = 'Bắt buộc'
    setErrors(e)
    return !e.displayName && !e.username && !e.password
  }

  const handleSave = async () => {
    if (!validate() || !encryptionKey) return
    setLoading(true)
    try {
      await addAccount({ displayName, username, password, url, notes }, encryptionKey)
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
        <Text style={styles.title}>Thêm mật khẩu</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Input
          label="Tên tài khoản"
          placeholder="VD: Gmail, Facebook..."
          value={displayName}
          onChangeText={setDisplayName}
          error={errors.displayName}
        />
        <Input
          label="Tên đăng nhập / Email"
          placeholder="user@example.com"
          value={username}
          onChangeText={setUsername}
          keyboardType="email-address"
          error={errors.username}
        />
        <View style={styles.passwordRow}>
          <View style={styles.flex}>
            <Input
              label="Mật khẩu"
              placeholder="Mật khẩu"
              value={password}
              onChangeText={setPassword}
              secure
              error={errors.password}
            />
          </View>
          <TouchableOpacity
            style={styles.genBtn}
            onPress={() => setPassword(generatePassword())}
          >
            <Ionicons name="refresh" size={20} color={colors.accent} />
          </TouchableOpacity>
        </View>
        <Input
          label="Website (tuỳ chọn)"
          placeholder="https://example.com"
          value={url}
          onChangeText={setUrl}
          keyboardType="url"
          autoCapitalize="none"
        />
        <Input
          label="Ghi chú (tuỳ chọn)"
          placeholder="Thêm ghi chú..."
          value={notes}
          onChangeText={setNotes}
          multiline
          numberOfLines={3}
          style={{ minHeight: 80, textAlignVertical: 'top' }}
        />
        <Button label="Lưu" onPress={handleSave} loading={loading} />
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
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
  },
  genBtn: {
    width: 48,
    height: 48,
    backgroundColor: colors.card,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 0,
  },
})
