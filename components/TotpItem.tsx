import { useEffect, useState, useCallback } from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import * as Clipboard from 'expo-clipboard'
import { generateTOTP, getTimeRemaining } from '@/lib/totp'
import { colors, radius, spacing, fontSize } from '@/constants/theme'
import type { TotpEntry } from '@/types'

interface TotpItemProps {
  item: TotpEntry
  onLongPress?: () => void
}

export function TotpItem({ item, onLongPress }: TotpItemProps) {
  const [code, setCode] = useState('------')
  const [remaining, setRemaining] = useState<number>(item.period)
  const [copied, setCopied] = useState(false)

  const refresh = useCallback(async () => {
    const newCode = await generateTOTP(item.secret, item.period, item.digits, item.algorithm)
    setCode(newCode)
  }, [item.secret, item.period, item.digits, item.algorithm])

  useEffect(() => {
    refresh()
    const interval = setInterval(() => {
      const rem = getTimeRemaining(item.period)
      setRemaining(rem)
      if (rem === item.period) refresh()
    }, 1000)
    return () => clearInterval(interval)
  }, [refresh, item.period])

  const handleCopy = async () => {
    await Clipboard.setStringAsync(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const progress = remaining / item.period
  const isLow = remaining <= 5
  const codeColor = isLow ? colors.danger : colors.success
  const formatted = code.slice(0, 3) + ' ' + code.slice(3)

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={handleCopy}
      onLongPress={onLongPress}
      activeOpacity={0.7}
    >
      <View style={styles.left}>
        <Text style={styles.issuer}>{item.issuer}</Text>
        <Text style={styles.account}>{item.account}</Text>
      </View>
      <View style={styles.right}>
        <Text style={[styles.code, { color: codeColor }]}>{formatted}</Text>
        <View style={styles.timerRow}>
          <View style={styles.timerBar}>
            <View style={[styles.timerFill, { width: `${progress * 100}%` as any, backgroundColor: codeColor }]} />
          </View>
          <Text style={[styles.timerText, { color: codeColor }]}>{remaining}s</Text>
        </View>
        {copied && <Text style={styles.copied}>Đã sao chép</Text>}
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    gap: spacing.md,
  },
  left: {
    flex: 1,
    gap: 2,
  },
  issuer: {
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  account: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
  },
  right: {
    alignItems: 'flex-end',
    gap: 4,
  },
  code: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    letterSpacing: 2,
    fontVariant: ['tabular-nums'],
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  timerBar: {
    width: 60,
    height: 3,
    backgroundColor: colors.card,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  timerFill: {
    height: '100%',
    borderRadius: radius.full,
  },
  timerText: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    width: 24,
    textAlign: 'right',
  },
  copied: {
    fontSize: fontSize.xs,
    color: colors.success,
  },
})
