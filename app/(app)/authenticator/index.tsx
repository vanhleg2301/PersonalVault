import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert } from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useVaultStore } from '@/stores/vault'
import { TotpItem } from '@/components/TotpItem'
import { colors, spacing, fontSize, radius } from '@/constants/theme'

export default function AuthenticatorScreen() {
  const { totpEntries, deleteTotp } = useVaultStore()

  const handleLongPress = (id: string, name: string) => {
    Alert.alert('Xóa', `Xóa "${name}"?`, [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Xóa', style: 'destructive', onPress: () => deleteTotp(id) },
    ])
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Xác thực 2 bước</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => router.push('/(app)/authenticator/add')}
        >
          <Ionicons name="add" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={totpEntries}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TotpItem
            item={item}
            onLongPress={() => handleLongPress(item.id, item.displayName)}
          />
        )}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="shield-outline" size={40} color={colors.textTertiary} />
            <Text style={styles.emptyText}>Chưa có mã 2FA</Text>
            <Text style={styles.emptyHint}>Nhấn + để thêm tài khoản 2FA</Text>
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
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: { padding: spacing.lg, paddingTop: 0 },
  empty: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xxl },
  emptyText: { color: colors.textSecondary, fontSize: fontSize.md, fontWeight: '600' },
  emptyHint: { color: colors.textTertiary, fontSize: fontSize.sm },
})
