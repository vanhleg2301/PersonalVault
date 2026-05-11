import { useState, useEffect } from 'react'
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Alert,
} from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useAuthStore } from '@/stores/auth'
import { useVaultStore } from '@/stores/vault'
import { getVaultMeta } from '@/lib/database'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { colors, spacing, fontSize, radius } from '@/constants/theme'

export default function UnlockScreen() {
  const { unlockWithPassword, unlockWithBiometric, biometricAvailable, encryptionKey } = useAuthStore()
  const loadAll = useVaultStore((s) => s.loadAll)
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [bioLoading, setBioLoading] = useState(false)
  const [error, setError] = useState('')
  const [biometricEnabled, setBiometricEnabled] = useState(false)

  useEffect(() => {
    getVaultMeta().then((meta) => {
      if (meta?.biometric_enabled) setBiometricEnabled(true)
    })
  }, [])

  useEffect(() => {
    if (biometricEnabled && biometricAvailable) {
      handleBiometric()
    }
  }, [biometricEnabled, biometricAvailable])

  const handleBiometric = async () => {
    setBioLoading(true)
    try {
      const ok = await unlockWithBiometric()
      if (ok) {
        const key = useAuthStore.getState().encryptionKey!
        await loadAll(key)
        router.replace('/(app)')
      }
    } finally {
      setBioLoading(false)
    }
  }

  const handlePassword = async () => {
    if (!password) return
    setError('')
    setLoading(true)
    try {
      const ok = await unlockWithPassword(password)
      if (!ok) {
        setError('Mật khẩu không đúng')
        return
      }
      const key = useAuthStore.getState().encryptionKey!
      await loadAll(key)
      router.replace('/(app)')
    } finally {
      setLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.content}>
        <View style={styles.hero}>
          <View style={styles.iconWrap}>
            <Ionicons name="lock-closed" size={40} color={colors.accent} />
          </View>
          <Text style={styles.title}>Personal Vault</Text>
          <Text style={styles.subtitle}>Nhập mật khẩu để mở khóa</Text>
        </View>

        <View style={styles.form}>
          <Input
            label=""
            placeholder="Mật khẩu chủ"
            value={password}
            onChangeText={(v) => { setPassword(v); setError('') }}
            secure
            error={error}
            onSubmitEditing={handlePassword}
            returnKeyType="done"
          />
          <Button
            label="Mở khóa"
            onPress={handlePassword}
            loading={loading}
            disabled={!password}
          />
        </View>

        {biometricAvailable && biometricEnabled && (
          <TouchableOpacity style={styles.bioBtn} onPress={handleBiometric} disabled={bioLoading}>
            <Ionicons name="finger-print" size={32} color={bioLoading ? colors.textTertiary : colors.accent} />
            <Text style={[styles.bioText, bioLoading && { color: colors.textTertiary }]}>
              {bioLoading ? 'Đang xác thực...' : 'Dùng Face ID / Touch ID'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    flex: 1,
    padding: spacing.lg,
    justifyContent: 'center',
    gap: spacing.xl,
  },
  hero: {
    alignItems: 'center',
    gap: spacing.md,
  },
  iconWrap: {
    width: 80,
    height: 80,
    borderRadius: radius.full,
    backgroundColor: colors.accent + '20',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: colors.text,
    fontSize: fontSize.xxl,
    fontWeight: '700',
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: fontSize.md,
  },
  form: {
    gap: spacing.md,
  },
  bioBtn: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.lg,
  },
  bioText: {
    color: colors.accent,
    fontSize: fontSize.sm,
    fontWeight: '500',
  },
})
