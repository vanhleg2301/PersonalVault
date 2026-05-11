import { useEffect } from 'react'
import { View, ActivityIndicator, StyleSheet } from 'react-native'
import { router } from 'expo-router'
import { useAuthStore } from '@/stores/auth'
import { colors } from '@/constants/theme'

export default function IndexScreen() {
  const { isSetup, isUnlocked } = useAuthStore()

  useEffect(() => {
    if (isUnlocked) {
      router.replace('/(app)')
    } else if (isSetup) {
      router.replace('/unlock')
    } else {
      router.replace('/setup')
    }
  }, [isSetup, isUnlocked])

  return (
    <View style={styles.container}>
      <ActivityIndicator color={colors.accent} size="large" />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
