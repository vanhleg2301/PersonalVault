import * as SQLite from 'expo-sqlite'

let _db: SQLite.SQLiteDatabase | null = null

export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (_db) return _db
  _db = await SQLite.openDatabaseAsync('vault.db')
  await migrate(_db)
  return _db
}

async function migrate(db: SQLite.SQLiteDatabase): Promise<void> {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS vault_meta (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      salt TEXT NOT NULL,
      verification_hash TEXT NOT NULL,
      biometric_enabled INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS accounts (
      id TEXT PRIMARY KEY,
      display_name TEXT NOT NULL,
      encrypted_data TEXT NOT NULL,
      iv TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      deleted_at INTEGER
    );

    CREATE TABLE IF NOT EXISTS totp_entries (
      id TEXT PRIMARY KEY,
      display_name TEXT NOT NULL,
      issuer TEXT NOT NULL,
      encrypted_data TEXT NOT NULL,
      iv TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      deleted_at INTEGER
    );

    CREATE TABLE IF NOT EXISTS documents (
      id TEXT PRIMARY KEY,
      display_name TEXT NOT NULL,
      category TEXT NOT NULL,
      encrypted_data TEXT NOT NULL,
      iv TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      deleted_at INTEGER
    );
  `)
}

export type VaultMeta = {
  salt: string
  verification_hash: string
  biometric_enabled: number
}

export async function getVaultMeta(): Promise<VaultMeta | null> {
  const db = await getDb()
  return db.getFirstAsync<VaultMeta>('SELECT salt, verification_hash, biometric_enabled FROM vault_meta WHERE id = 1')
}

export async function setVaultMeta(meta: Omit<VaultMeta, 'biometric_enabled'> & { biometric_enabled?: number }): Promise<void> {
  const db = await getDb()
  const now = Date.now()
  await db.runAsync(
    `INSERT OR REPLACE INTO vault_meta (id, salt, verification_hash, biometric_enabled, created_at, updated_at)
     VALUES (1, ?, ?, ?, COALESCE((SELECT created_at FROM vault_meta WHERE id = 1), ?), ?)`,
    meta.salt,
    meta.verification_hash,
    meta.biometric_enabled ?? 0,
    now,
    now
  )
}
