function base32Decode(input: string): Uint8Array {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  const clean = input.toUpperCase().replace(/[^A-Z2-7]/g, '')
  const output: number[] = []
  let bits = 0
  let value = 0

  for (const char of clean) {
    const idx = alphabet.indexOf(char)
    if (idx === -1) continue
    value = (value << 5) | idx
    bits += 5
    if (bits >= 8) {
      output.push((value >>> (bits - 8)) & 0xff)
      bits -= 8
    }
  }

  return new Uint8Array(output)
}

function counterToBytes(counter: number): Uint8Array {
  const bytes = new Uint8Array(8)
  let c = counter
  for (let i = 7; i >= 0; i--) {
    bytes[i] = c & 0xff
    c = Math.floor(c / 256)
  }
  return bytes
}

export async function generateTOTP(
  secret: string,
  period = 30,
  digits = 6,
  algorithm: 'SHA1' | 'SHA256' | 'SHA512' = 'SHA1'
): Promise<string> {
  const secretBytes = base32Decode(secret)
  const counter = Math.floor(Date.now() / 1000 / period)
  const counterBytes = counterToBytes(counter)

  const hashAlgo = algorithm === 'SHA1' ? 'SHA-1' : algorithm === 'SHA256' ? 'SHA-256' : 'SHA-512'

  const key = await crypto.subtle.importKey(
    'raw',
    secretBytes as unknown as BufferSource,
    { name: 'HMAC', hash: hashAlgo },
    false,
    ['sign']
  )

  const signature = await crypto.subtle.sign('HMAC', key, counterBytes as unknown as BufferSource)
  const hmac = new Uint8Array(signature)

  const offset = hmac[hmac.length - 1] & 0xf
  const code =
    (((hmac[offset] & 0x7f) << 24) |
      ((hmac[offset + 1] & 0xff) << 16) |
      ((hmac[offset + 2] & 0xff) << 8) |
      (hmac[offset + 3] & 0xff)) %
    Math.pow(10, digits)

  return code.toString().padStart(digits, '0')
}

export function getTimeRemaining(period = 30): number {
  return period - (Math.floor(Date.now() / 1000) % period)
}

export function parseOtpAuthUri(uri: string): Partial<{
  issuer: string
  account: string
  secret: string
  algorithm: 'SHA1' | 'SHA256' | 'SHA512'
  digits: 6 | 8
  period: 30 | 60
}> {
  try {
    const url = new URL(uri)
    const params = url.searchParams
    const label = decodeURIComponent(url.pathname.slice(1))
    const colonIdx = label.indexOf(':')
    const issuer = colonIdx !== -1 ? label.slice(0, colonIdx) : (params.get('issuer') ?? '')
    const account = colonIdx !== -1 ? label.slice(colonIdx + 1).trim() : label

    return {
      issuer: params.get('issuer') ?? issuer,
      account,
      secret: params.get('secret') ?? '',
      algorithm: (params.get('algorithm') as 'SHA1' | 'SHA256' | 'SHA512') ?? 'SHA1',
      digits: Number(params.get('digits') ?? 6) as 6 | 8,
      period: Number(params.get('period') ?? 30) as 30 | 60,
    }
  } catch {
    return {}
  }
}
