import { useState } from 'react'
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TextInput,
  TouchableOpacity,
} from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useVaultStore } from '@/stores/vault'
import { VaultItem } from '@/components/VaultItem'
import { colors, spacing, fontSize, radius } from '@/constants/theme'
import type { AccountEntry } from '@/types'

export default function VaultScreen() {
  const accounts = useVaultStore((s) => s.accounts)
  const [query, setQuery] = useState('')

  const filtered = query
    ? accounts.filter(
        (a) =>
          a.displayName.toLowerCase().includes(query.toLowerCase()) ||
          a.username.toLowerCase().includes(query.toLowerCase())
      )
    : accounts

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Mật khẩu</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => router.push('/(app)/vault/add')}
        >
          <Ionicons name="add" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <View style={styles.searchRow}>
        <Ionicons name="search" size={18} color={colors.textTertiary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Tìm kiếm..."
          placeholderTextColor={colors.textTertiary}
          value={query}
          onChangeText={setQuery}
          autoCapitalize="none"
          autoCorrect={false}
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={18} color={colors.textTertiary} />
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <VaultItem
            item={item}
            onPress={() => router.push(`/(app)/vault/${item.id}`)}
          />
        )}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="key-outline" size={40} color={colors.textTertiary} />
            <Text style={styles.emptyText}>
              {query ? 'Không tìm thấy kết quả' : 'Chưa có mật khẩu nào'}
            </Text>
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
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    marginHorizontal: spacing.lg,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    color: colors.text,
    fontSize: fontSize.md,
  },
  list: { padding: spacing.lg, paddingTop: 0, gap: spacing.sm },
  separator: { height: spacing.sm },
  empty: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xxl },
  emptyText: { color: colors.textSecondary, fontSize: fontSize.md },
})
