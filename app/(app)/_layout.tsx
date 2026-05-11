import { useEffect } from 'react'
import { Tabs, router } from 'expo-router'
import { AppState, AppStateStatus } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useAuthStore } from '@/stores/auth'
import { useVaultStore } from '@/stores/vault'
import { colors, fontSize } from '@/constants/theme'

export default function AppLayout() {
  const { isUnlocked, lockVault } = useAuthStore()
  const clearAll = useVaultStore((s) => s.clearAll)

  useEffect(() => {
    if (!isUnlocked) {
      router.replace('/unlock')
    }
  }, [isUnlocked])

  useEffect(() => {
    let lockTimer: ReturnType<typeof setTimeout> | null = null

    const handleChange = (state: AppStateStatus) => {
      if (state === 'background' || state === 'inactive') {
        lockTimer = setTimeout(() => {
          lockVault()
          clearAll()
        }, 30_000) // lock after 30s in background
      } else if (state === 'active') {
        if (lockTimer) clearTimeout(lockTimer)
      }
    }

    const sub = AppState.addEventListener('change', handleChange)
    return () => sub.remove()
  }, [lockVault, clearAll])

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 88,
          paddingBottom: 24,
        },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarLabelStyle: { fontSize: fontSize.xs, fontWeight: '600' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Tổng quan',
          tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="vault"
        options={{
          title: 'Mật khẩu',
          tabBarIcon: ({ color, size }) => <Ionicons name="key" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="authenticator"
        options={{
          title: '2FA',
          tabBarIcon: ({ color, size }) => <Ionicons name="shield-checkmark" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="documents"
        options={{
          title: 'Giấy tờ',
          tabBarIcon: ({ color, size }) => <Ionicons name="document-text" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Cài đặt',
          tabBarIcon: ({ color, size }) => <Ionicons name="settings" size={size} color={color} />,
        }}
      />
    </Tabs>
  )
}
