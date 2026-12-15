import { createECDH } from 'node:crypto'

/**
 * The VAPID public key for a private key (both base64url, P-256). Deriving it means only
 * the private key has to be stored as a secret on the server.
 */
export function publicKeyFor(privateKey: string): string {
  const ecdh = createECDH('prime256v1')
  ecdh.setPrivateKey(Buffer.from(privateKey, 'base64url'))
  return ecdh.getPublicKey().toString('base64url')
}
