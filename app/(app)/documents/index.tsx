import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useVaultStore } from '@/stores/vault'
import { DocumentItem } from '@/components/DocumentItem'
import { colors, spacing, fontSize, radius } from '@/constants/theme'

export default function DocumentsScreen() {
  const documents = useVaultStore((s) => s.documents)

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Giấy tờ</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => router.push('/(app)/documents/add')}
        >
          <Ionicons name="add" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={documents}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <DocumentItem
            item={item}
            onPress={() => router.push(`/(app)/documents/${item.id}`)}
          />
        )}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="document-outline" size={40} color={colors.textTertiary} />
            <Text style={styles.emptyText}>Chưa có giấy tờ nào</Text>
            <Text style={styles.emptyHint}>Lưu CCCD, passport, thẻ ngân hàng...</Text>
          </View>
        }
      />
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
  title: { color: colors.text, fontSize: fontSize.xxl, fontWeight: '700' },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: '#f59e0b',
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: { padding: spacing.lg, paddingTop: 0 },
  empty: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xxl },
  emptyText: { color: colors.textSecondary, fontSize: fontSize.md, fontWeight: '600' },
  emptyHint: { color: colors.textTertiary, fontSize: fontSize.sm },
})
