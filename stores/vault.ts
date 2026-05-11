import { create } from 'zustand'
import { getDb } from '@/lib/database'
import { encrypt, decrypt, randomId } from '@/lib/crypto'
import type {
  AccountEntry,
  TotpEntry,
  DocumentEntry,
  EncryptedRow,
  TotpEncryptedRow,
  DocumentEncryptedRow,
} from '@/types'

type VaultState = {
  accounts: AccountEntry[]
  totpEntries: TotpEntry[]
  documents: DocumentEntry[]
  loadAll: (key: CryptoKey) => Promise<void>
  addAccount: (data: Omit<AccountEntry, 'id' | 'createdAt' | 'updatedAt'>, key: CryptoKey) => Promise<void>
  updateAccount: (id: string, data: Partial<Omit<AccountEntry, 'id' | 'createdAt' | 'updatedAt'>>, key: CryptoKey) => Promise<void>
  deleteAccount: (id: string) => Promise<void>
  addTotp: (data: Omit<TotpEntry, 'id' | 'createdAt' | 'updatedAt'>, key: CryptoKey) => Promise<void>
  updateTotp: (id: string, data: Partial<Omit<TotpEntry, 'id' | 'createdAt' | 'updatedAt'>>, key: CryptoKey) => Promise<void>
  deleteTotp: (id: string) => Promise<void>
  addDocument: (data: Omit<DocumentEntry, 'id' | 'createdAt' | 'updatedAt'>, key: CryptoKey) => Promise<void>
  updateDocument: (id: string, data: Partial<Omit<DocumentEntry, 'id' | 'createdAt' | 'updatedAt'>>, key: CryptoKey) => Promise<void>
  deleteDocument: (id: string) => Promise<void>
  clearAll: () => void
}

async function decryptRow<T>(row: EncryptedRow, key: CryptoKey): Promise<T> {
  const json = await decrypt(row.encrypted_data, row.iv, key)
  return JSON.parse(json) as T
}

export const useVaultStore = create<VaultState>((set, get) => ({
  accounts: [],
  totpEntries: [],
  documents: [],

  loadAll: async (key) => {
    const db = await getDb()
    const now = Date.now()

    const accountRows = await db.getAllAsync<EncryptedRow>(
      'SELECT * FROM accounts WHERE deleted_at IS NULL ORDER BY display_name ASC'
    )
    const totpRows = await db.getAllAsync<TotpEncryptedRow>(
      'SELECT * FROM totp_entries WHERE deleted_at IS NULL ORDER BY display_name ASC'
    )
    const docRows = await db.getAllAsync<DocumentEncryptedRow>(
      'SELECT * FROM documents WHERE deleted_at IS NULL ORDER BY display_name ASC'
    )

    const accounts = await Promise.all(
      accountRows.map(async (row) => {
        const data = await decryptRow<Omit<AccountEntry, 'id' | 'displayName' | 'createdAt' | 'updatedAt'>>(row, key)
        return {
          id: row.id,
          displayName: row.display_name,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
          ...data,
        } as AccountEntry
      })
    )

    const totpEntries = await Promise.all(
      totpRows.map(async (row) => {
        const data = await decryptRow<Omit<TotpEntry, 'id' | 'displayName' | 'issuer' | 'createdAt' | 'updatedAt'>>(row, key)
        return {
          id: row.id,
          displayName: row.display_name,
          issuer: row.issuer,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
          ...data,
        } as TotpEntry
      })
    )

    const documents = await Promise.all(
      docRows.map(async (row) => {
        const data = await decryptRow<Omit<DocumentEntry, 'id' | 'displayName' | 'category' | 'createdAt' | 'updatedAt'>>(row, key)
        return {
          id: row.id,
          displayName: row.display_name,
          category: row.category,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
          ...data,
        } as DocumentEntry
      })
    )

    set({ accounts, totpEntries, documents })
  },

  addAccount: async (data, key) => {
    const db = await getDb()
    const id = randomId()
    const now = Date.now()
    const payload = JSON.stringify({
      username: data.username,
      password: data.password,
      url: data.url,
      notes: data.notes,
    })
    const { ciphertext, iv } = await encrypt(payload, key)
    await db.runAsync(
      'INSERT INTO accounts (id, display_name, encrypted_data, iv, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
      id, data.displayName, ciphertext, iv, now, now
    )
    const entry: AccountEntry = { id, ...data, createdAt: now, updatedAt: now }
    set((s) => ({ accounts: [...s.accounts, entry].sort((a, b) => a.displayName.localeCompare(b.displayName)) }))
  },

  updateAccount: async (id, data, key) => {
    const db = await getDb()
    const now = Date.now()
    const current = get().accounts.find((a) => a.id === id)
    if (!current) return
    const updated = { ...current, ...data, updatedAt: now }
    const payload = JSON.stringify({
      username: updated.username,
      password: updated.password,
      url: updated.url,
      notes: updated.notes,
    })
    const { ciphertext, iv } = await encrypt(payload, key)
    await db.runAsync(
      'UPDATE accounts SET display_name = ?, encrypted_data = ?, iv = ?, updated_at = ? WHERE id = ?',
      updated.displayName, ciphertext, iv, now, id
    )
    set((s) => ({
      accounts: s.accounts.map((a) => (a.id === id ? updated : a)).sort((a, b) => a.displayName.localeCompare(b.displayName)),
    }))
  },

  deleteAccount: async (id) => {
    const db = await getDb()
    await db.runAsync('UPDATE accounts SET deleted_at = ? WHERE id = ?', Date.now(), id)
    set((s) => ({ accounts: s.accounts.filter((a) => a.id !== id) }))
  },

  addTotp: async (data, key) => {
    const db = await getDb()
    const id = randomId()
    const now = Date.now()
    const payload = JSON.stringify({
      account: data.account,
      secret: data.secret,
      algorithm: data.algorithm,
      digits: data.digits,
      period: data.period,
    })
    const { ciphertext, iv } = await encrypt(payload, key)
    await db.runAsync(
      'INSERT INTO totp_entries (id, display_name, issuer, encrypted_data, iv, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      id, data.displayName, data.issuer, ciphertext, iv, now, now
    )
    const entry: TotpEntry = { id, ...data, createdAt: now, updatedAt: now }
    set((s) => ({ totpEntries: [...s.totpEntries, entry].sort((a, b) => a.displayName.localeCompare(b.displayName)) }))
  },

  updateTotp: async (id, data, key) => {
    const db = await getDb()
    const now = Date.now()
    const current = get().totpEntries.find((t) => t.id === id)
    if (!current) return
    const updated = { ...current, ...data, updatedAt: now }
    const payload = JSON.stringify({
      account: updated.account,
      secret: updated.secret,
      algorithm: updated.algorithm,
      digits: updated.digits,
      period: updated.period,
    })
    const { ciphertext, iv } = await encrypt(payload, key)
    await db.runAsync(
      'UPDATE totp_entries SET display_name = ?, issuer = ?, encrypted_data = ?, iv = ?, updated_at = ? WHERE id = ?',
      updated.displayName, updated.issuer, ciphertext, iv, now, id
    )
    set((s) => ({ totpEntries: s.totpEntries.map((t) => (t.id === id ? updated : t)) }))
  },

  deleteTotp: async (id) => {
    const db = await getDb()
    await db.runAsync('UPDATE totp_entries SET deleted_at = ? WHERE id = ?', Date.now(), id)
    set((s) => ({ totpEntries: s.totpEntries.filter((t) => t.id !== id) }))
  },

  addDocument: async (data, key) => {
    const db = await getDb()
    const id = randomId()
    const now = Date.now()
    const payload = JSON.stringify({ fields: data.fields, notes: data.notes })
    const { ciphertext, iv } = await encrypt(payload, key)
    await db.runAsync(
      'INSERT INTO documents (id, display_name, category, encrypted_data, iv, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      id, data.displayName, data.category, ciphertext, iv, now, now
    )
    const entry: DocumentEntry = { id, ...data, createdAt: now, updatedAt: now }
    set((s) => ({ documents: [...s.documents, entry].sort((a, b) => a.displayName.localeCompare(b.displayName)) }))
  },

  updateDocument: async (id, data, key) => {
    const db = await getDb()
    const now = Date.now()
    const current = get().documents.find((d) => d.id === id)
    if (!current) return
    const updated = { ...current, ...data, updatedAt: now }
    const payload = JSON.stringify({ fields: updated.fields, notes: updated.notes })
    const { ciphertext, iv } = await encrypt(payload, key)
    await db.runAsync(
      'UPDATE documents SET display_name = ?, category = ?, encrypted_data = ?, iv = ?, updated_at = ? WHERE id = ?',
      updated.displayName, updated.category, ciphertext, iv, now, id
    )
    set((s) => ({ documents: s.documents.map((d) => (d.id === id ? updated : d)) }))
  },

  deleteDocument: async (id) => {
    const db = await getDb()
    await db.runAsync('UPDATE documents SET deleted_at = ? WHERE id = ?', Date.now(), id)
    set((s) => ({ documents: s.documents.filter((d) => d.id !== id) }))
  },

  clearAll: () => {
    set({ accounts: [], totpEntries: [], documents: [] })
  },
}))
