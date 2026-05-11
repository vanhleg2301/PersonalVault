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
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import * as Clipboard from 'expo-clipboard'
import { useVaultStore } from '@/stores/vault'
import { useAuthStore } from '@/stores/auth'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { colors, spacing, fontSize, radius } from '@/constants/theme'

function CopyField({ label, value, secure }: { label: string; value: string; secure?: boolean }) {
  const [revealed, setRevealed] = useState(false)
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await Clipboard.setStringAsync(value)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <View style={fieldStyles.wrapper}>
      <Text style={fieldStyles.label}>{label}</Text>
      <View style={fieldStyles.row}>
        <Text style={fieldStyles.value} numberOfLines={secure && !revealed ? 1 : undefined}>
          {secure && !revealed ? '••••••••••••' : value}
        </Text>
        <View style={fieldStyles.actions}>
          {secure && (
            <TouchableOpacity onPress={() => setRevealed((v) => !v)} style={fieldStyles.btn}>
              <Ionicons
                name={revealed ? 'eye-off-outline' : 'eye-outline'}
                size={18}
                color={colors.textSecondary}
              />
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={handleCopy} style={fieldStyles.btn}>
            <Ionicons
              name={copied ? 'checkmark' : 'copy-outline'}
              size={18}
              color={copied ? colors.success : colors.textSecondary}
            />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  )
}

const fieldStyles = StyleSheet.create({
  wrapper: { gap: 4 },
  label: { color: colors.textSecondary, fontSize: fontSize.xs, fontWeight: '500' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  value: { flex: 1, color: colors.text, fontSize: fontSize.md },
  actions: { flexDirection: 'row', gap: spacing.sm },
  btn: { padding: 4 },
})

export default function AccountDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const accounts = useVaultStore((s) => s.accounts)
  const { updateAccount, deleteAccount } = useVaultStore()
  const encryptionKey = useAuthStore((s) => s.encryptionKey)
  const item = accounts.find((a) => a.id === id)

  const [editing, setEditing] = useState(false)
  const [displayName, setDisplayName] = useState(item?.displayName ?? '')
  const [username, setUsername] = useState(item?.username ?? '')
  const [password, setPassword] = useState(item?.password ?? '')
  const [url, setUrl] = useState(item?.url ?? '')
  const [notes, setNotes] = useState(item?.notes ?? '')
  const [loading, setLoading] = useState(false)

  if (!item) {
    return (
      <View style={styles.container}>
        <Text style={{ color: colors.text }}>Không tìm thấy</Text>
      </View>
    )
  }

  const handleSave = async () => {
    if (!encryptionKey) return
    setLoading(true)
    try {
      await updateAccount(id, { displayName, username, password, url, notes }, encryptionKey)
      setEditing(false)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = () => {
    Alert.alert('Xóa tài khoản', `Bạn chắc chắn muốn xóa "${item.displayName}"?`, [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: async () => {
          await deleteAccount(id)
          router.back()
        },
      },
    ])
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title} numberOfLines={1}>{item.displayName}</Text>
        <TouchableOpacity onPress={() => setEditing((e) => !e)}>
          <Ionicons name={editing ? 'close' : 'pencil'} size={22} color={colors.accent} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {editing ? (
          <>
            <Input label="Tên" value={displayName} onChangeText={setDisplayName} />
            <Input label="Tên đăng nhập" value={username} onChangeText={setUsername} keyboardType="email-address" />
            <Input label="Mật khẩu" value={password} onChangeText={setPassword} secure />
            <Input label="Website" value={url} onChangeText={setUrl} keyboardType="url" autoCapitalize="none" />
            <Input
              label="Ghi chú"
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3}
              style={{ minHeight: 80, textAlignVertical: 'top' }}
            />
            <Button label="Lưu thay đổi" onPress={handleSave} loading={loading} />
            <Button label="Xóa tài khoản" onPress={handleDelete} variant="danger" />
          </>
        ) : (
          <View style={styles.fields}>
            <CopyField label="Tên đăng nhập" value={item.username} />
            <CopyField label="Mật khẩu" value={item.password} secure />
            {item.url ? <CopyField label="Website" value={item.url} /> : null}
            {item.notes ? (
              <View style={styles.notes}>
                <Text style={styles.notesLabel}>Ghi chú</Text>
                <Text style={styles.notesText}>{item.notes}</Text>
              </View>
            ) : null}
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.lg,
    paddingTop: 60,
  },
  title: { flex: 1, color: colors.text, fontSize: fontSize.lg, fontWeight: '600', textAlign: 'center', marginHorizontal: spacing.md },
  scroll: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.md },
  fields: { gap: spacing.md },
  notes: { gap: 4 },
  notesLabel: { color: colors.textSecondary, fontSize: fontSize.xs, fontWeight: '500' },
  notesText: { color: colors.text, fontSize: fontSize.md, lineHeight: 22 },
})
