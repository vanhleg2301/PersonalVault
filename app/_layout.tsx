import { useEffect } from 'react'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useAuthStore } from '@/stores/auth'

export default function RootLayout() {
  const checkSetup = useAuthStore((s) => s.checkSetup)

  useEffect(() => {
    checkSetup()
  }, [checkSetup])

  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="setup" />
        <Stack.Screen name="unlock" />
        <Stack.Screen name="(app)" />
      </Stack>
    </>
  )
}
