import { create } from 'zustand'
import * as SecureStore from 'expo-secure-store'
import * as LocalAuthentication from 'expo-local-authentication'
import { deriveKey, deriveVerificationHash, generateSalt, randomId } from '@/lib/crypto'
import { getVaultMeta, setVaultMeta } from '@/lib/database'

const SECURE_KEY_NAME = 'vault_encryption_key_b64'

type AuthState = {
  isSetup: boolean
  isUnlocked: boolean
  encryptionKey: CryptoKey | null
  biometricAvailable: boolean
  checkSetup: () => Promise<void>
  setupVault: (password: string, enableBiometric: boolean) => Promise<void>
  unlockWithPassword: (password: string) => Promise<boolean>
  unlockWithBiometric: () => Promise<boolean>
  lockVault: () => void
  enableBiometric: (key: CryptoKey) => Promise<void>
  disableBiometric: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set, get) => ({
  isSetup: false,
  isUnlocked: false,
  encryptionKey: null,
  biometricAvailable: false,

  checkSetup: async () => {
    const meta = await getVaultMeta()
    const hardware = await LocalAuthentication.hasHardwareAsync()
    const enrolled = await LocalAuthentication.isEnrolledAsync()
    set({
      isSetup: meta !== null,
      biometricAvailable: hardware && enrolled,
    })
  },

  setupVault: async (password, enableBiometric) => {
    const salt = await generateSalt()
    const verificationHash = await deriveVerificationHash(password, salt)
    const key = await deriveKey(password, salt)

    await setVaultMeta({
      salt,
      verification_hash: verificationHash,
      biometric_enabled: 0,
    })

    if (enableBiometric) {
      await get().enableBiometric(key)
    }

    set({ isSetup: true, isUnlocked: true, encryptionKey: key })
  },

  unlockWithPassword: async (password) => {
    const meta = await getVaultMeta()
    if (!meta) return false

    const hash = await deriveVerificationHash(password, meta.salt)
    if (hash !== meta.verification_hash) return false

    const key = await deriveKey(password, meta.salt)
    set({ isUnlocked: true, encryptionKey: key })
    return true
  },

  unlockWithBiometric: async () => {
    try {
      const b64Key = await SecureStore.getItemAsync(SECURE_KEY_NAME, {
        requireAuthentication: true,
      })
      if (!b64Key) return false

      const keyBytes = Uint8Array.from(atob(b64Key), (c) => c.charCodeAt(0))
      const key = await crypto.subtle.importKey(
        'raw',
        keyBytes,
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt', 'decrypt']
      )
      set({ isUnlocked: true, encryptionKey: key })
      return true
    } catch {
      return false
    }
  },

  lockVault: () => {
    set({ isUnlocked: false, encryptionKey: null })
  },

  enableBiometric: async (key) => {
    const exported = await crypto.subtle.exportKey('raw', key)
    const b64 = btoa(String.fromCharCode(...new Uint8Array(exported)))
    await SecureStore.setItemAsync(SECURE_KEY_NAME, b64, {
      requireAuthentication: true,
    })
    const meta = await getVaultMeta()
    if (meta) {
      await setVaultMeta({ ...meta, biometric_enabled: 1 })
    }
  },

  disableBiometric: async () => {
    await SecureStore.deleteItemAsync(SECURE_KEY_NAME)
    const meta = await getVaultMeta()
    if (meta) {
      await setVaultMeta({ ...meta, biometric_enabled: 0 })
    }
  },
}))
