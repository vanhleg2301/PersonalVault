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
import { colors, spacing, fontSize, radius } from '@/constants/theme'
import { DOCUMENT_CATEGORY_LABELS } from '@/types'
import type { DocumentCategory, DocumentField } from '@/types'

const CATEGORIES = Object.entries(DOCUMENT_CATEGORY_LABELS) as [DocumentCategory, string][]

const TEMPLATES: Record<DocumentCategory, DocumentField[]> = {
  id_card: [
    { label: 'Số CCCD', value: '', sensitive: true },
    { label: 'Họ và tên', value: '', sensitive: false },
    { label: 'Ngày sinh', value: '', sensitive: false },
    { label: 'Ngày cấp', value: '', sensitive: false },
    { label: 'Nơi cấp', value: '', sensitive: false },
  ],
  passport: [
    { label: 'Số hộ chiếu', value: '', sensitive: true },
    { label: 'Họ và tên', value: '', sensitive: false },
    { label: 'Quốc tịch', value: '', sensitive: false },
    { label: 'Ngày hết hạn', value: '', sensitive: false },
  ],
  bank_card: [
    { label: 'Số thẻ', value: '', sensitive: true },
    { label: 'Tên ngân hàng', value: '', sensitive: false },
    { label: 'Tên chủ thẻ', value: '', sensitive: false },
    { label: 'Ngày hết hạn', value: '', sensitive: false },
    { label: 'CVV', value: '', sensitive: true },
  ],
  insurance: [
    { label: 'Số thẻ BHYT', value: '', sensitive: true },
    { label: 'Họ và tên', value: '', sensitive: false },
    { label: 'Ngày hết hạn', value: '', sensitive: false },
    { label: 'Nơi đăng ký KCB', value: '', sensitive: false },
  ],
  driver_license: [
    { label: 'Số GPLX', value: '', sensitive: true },
    { label: 'Hạng', value: '', sensitive: false },
    { label: 'Họ và tên', value: '', sensitive: false },
    { label: 'Ngày hết hạn', value: '', sensitive: false },
  ],
  other: [
    { label: 'Số hiệu', value: '', sensitive: true },
    { label: 'Mô tả', value: '', sensitive: false },
  ],
}

export default function AddDocumentScreen() {
  const addDocument = useVaultStore((s) => s.addDocument)
  const encryptionKey = useAuthStore((s) => s.encryptionKey)
  const [displayName, setDisplayName] = useState('')
  const [category, setCategory] = useState<DocumentCategory>('id_card')
  const [fields, setFields] = useState<DocumentField[]>(TEMPLATES.id_card)
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)

  const handleCategoryChange = (cat: DocumentCategory) => {
    setCategory(cat)
    setFields(TEMPLATES[cat])
  }

  const updateField = (idx: number, value: string) => {
    setFields((prev) => prev.map((f, i) => (i === idx ? { ...f, value } : f)))
  }

  const handleSave = async () => {
    if (!displayName.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên giấy tờ.')
      return
    }
    if (!encryptionKey) return
    setLoading(true)
    try {
      await addDocument({ displayName, category, fields, notes }, encryptionKey)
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
        <Text style={styles.title}>Thêm giấy tờ</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Input
          label="Tên giấy tờ"
          placeholder="VD: CCCD của tôi"
          value={displayName}
          onChangeText={setDisplayName}
        />

        <View style={styles.catSection}>
          <Text style={styles.catLabel}>Loại giấy tờ</Text>
          <View style={styles.catGrid}>
            {CATEGORIES.map(([cat, label]) => (
              <TouchableOpacity
                key={cat}
                style={[styles.catChip, category === cat && styles.catChipActive]}
                onPress={() => handleCategoryChange(cat)}
              >
                <Text style={[styles.catChipText, category === cat && styles.catChipTextActive]}>
                  {label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {fields.map((field, idx) => (
          <Input
            key={idx}
            label={field.label + (field.sensitive ? ' 🔒' : '')}
            placeholder={`Nhập ${field.label.toLowerCase()}...`}
            value={field.value}
            onChangeText={(v) => updateField(idx, v)}
            secure={field.sensitive}
          />
        ))}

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
  catSection: { gap: spacing.sm },
  catLabel: { color: colors.textSecondary, fontSize: fontSize.sm, fontWeight: '500' },
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  catChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  catChipActive: {
    backgroundColor: colors.accent + '20',
    borderColor: colors.accent,
  },
  catChipText: { color: colors.textSecondary, fontSize: fontSize.sm },
  catChipTextActive: { color: colors.accent, fontWeight: '600' },
})
