export type AccountEntry = {
  id: string
  displayName: string
  username: string
  password: string
  url?: string
  notes?: string
  createdAt: number
  updatedAt: number
}

export type TotpEntry = {
  id: string
  displayName: string
  issuer: string
  account: string
  secret: string
  algorithm: 'SHA1' | 'SHA256' | 'SHA512'
  digits: 6 | 8
  period: 30 | 60
  createdAt: number
  updatedAt: number
}

export type DocumentCategory =
  | 'id_card'
  | 'passport'
  | 'bank_card'
  | 'insurance'
  | 'driver_license'
  | 'other'

export const DOCUMENT_CATEGORY_LABELS: Record<DocumentCategory, string> = {
  id_card: 'CCCD / CMND',
  passport: 'Hộ chiếu',
  bank_card: 'Thẻ ngân hàng',
  insurance: 'Bảo hiểm',
  driver_license: 'Bằng lái xe',
  other: 'Khác',
}

export type DocumentField = {
  label: string
  value: string
  sensitive: boolean
}

export type DocumentEntry = {
  id: string
  displayName: string
  category: DocumentCategory
  fields: DocumentField[]
  notes?: string
  createdAt: number
  updatedAt: number
}

export type EncryptedRow = {
  id: string
  display_name: string
  encrypted_data: string
  iv: string
  created_at: number
  updated_at: number
  deleted_at: number | null
}

export type TotpEncryptedRow = EncryptedRow & {
  issuer: string
}

export type DocumentEncryptedRow = EncryptedRow & {
  category: string
}
