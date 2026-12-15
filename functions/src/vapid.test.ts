import { generateKeyPairSync } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { publicKeyFor } from './vapid'

describe('publicKeyFor', () => {
  it('derives the uncompressed P-256 public key from the private key', () => {
    const { privateKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' })
    const jwk = privateKey.export({ format: 'jwk' })
    const expected = Buffer.concat([Buffer.from([4]), Buffer.from(jwk.x!, 'base64url'), Buffer.from(jwk.y!, 'base64url')])
    expect(publicKeyFor(jwk.d!)).toBe(expected.toString('base64url'))
  })
})
