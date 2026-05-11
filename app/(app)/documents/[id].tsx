import { useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import * as Clipboard from 'expo-clipboard'
import { useVaultStore } from '@/stores/vault'
import { useAuthStore } from '@/stores/auth'
import { colors, spacing, fontSize, radius } from '@/constants/theme'
import { DOCUMENT_CATEGORY_LABELS } from '@/types'
import type { DocumentField } from '@/types'

function FieldRow({ field }: { field: DocumentField }) {
  const [revealed, setRevealed] = useState(false)
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await Clipboard.setStringAsync(field.value)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <View style={fieldStyles.wrapper}>
      <Text style={fieldStyles.label}>{field.label}</Text>
      <View style={fieldStyles.row}>
        <Text style={fieldStyles.value}>
          {field.sensitive && !revealed ? '••••••••••••' : field.value || '—'}
        </Text>
        {field.value ? (
          <View style={fieldStyles.actions}>
            {field.sensitive && (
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
        ) : null}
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

export default function DocumentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { documents, deleteDocument } = useVaultStore()
  const item = documents.find((d) => d.id === id)

  if (!item) {
    return (
      <View style={styles.container}>
        <Text style={{ color: colors.text }}>Không tìm thấy</Text>
      </View>
    )
  }

  const handleDelete = () => {
    Alert.alert('Xóa giấy tờ', `Bạn chắc chắn muốn xóa "${item.displayName}"?`, [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: async () => {
          await deleteDocument(id)
          router.back()
        },
      },
    ])
  }

  return (
    <View style={styles.flex}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.title} numberOfLines={1}>{item.displayName}</Text>
          <Text style={styles.category}>{DOCUMENT_CATEGORY_LABELS[item.category]}</Text>
        </View>
        <TouchableOpacity onPress={handleDelete}>
          <Ionicons name="trash-outline" size={22} color={colors.danger} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {item.fields.map((field, idx) => (
          <FieldRow key={idx} field={field} />
        ))}
        {item.notes ? (
          <View style={styles.notes}>
            <Text style={styles.notesLabel}>Ghi chú</Text>
            <Text style={styles.notesText}>{item.notes}</Text>
          </View>
        ) : null}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    paddingTop: 60,
    gap: spacing.md,
  },
  headerCenter: { flex: 1, gap: 2 },
  title: { color: colors.text, fontSize: fontSize.lg, fontWeight: '600' },
  category: { color: colors.textSecondary, fontSize: fontSize.sm },
  scroll: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.md },
  notes: { gap: 4 },
  notesLabel: { color: colors.textSecondary, fontSize: fontSize.xs, fontWeight: '500' },
  notesText: { color: colors.text, fontSize: fontSize.md, lineHeight: 22 },
})
