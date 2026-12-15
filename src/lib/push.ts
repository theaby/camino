import { deleteDoc, doc, setDoc, serverTimestamp, Timestamp, type Firestore } from 'firebase/firestore'
import { msUntil } from './reminders'

/**
 * Push reminders: the server (functions/) sends one at the chosen time on days without
 * practice, even when Camino is closed. Each subscribed device has a document at
 * users/{uid}/push/{deviceId}.
 */

/**
 * Public VAPID key for the reminder server, base64url. Safe to ship. Pairs with the
 * VAPID_PRIVATE_KEY secret on the server. VITE_VAPID_PUBLIC_KEY overrides it.
 */
export const VAPID_PUBLIC_KEY = 'BC3XlDlivSeGTrj0bZJ_icOW4yhKXK_cIMvWxvlqf9f0sYYSqFYNIslrwZNA35tMf-zDZuVRILr87RxhA1xPajs'

export function vapidPublicKey(): string {
  return import.meta.env.VITE_VAPID_PUBLIC_KEY?.trim() || VAPID_PUBLIC_KEY
}

export function pushSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window &&
    vapidPublicKey() !== ''
  )
}

/** iPhone and iPad get web push only for a web app opened from the Home Screen. */
export function needsHomeScreen(): boolean {
  if (typeof window === 'undefined') return false
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  const standalone =
    window.matchMedia?.('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true
  return ios && !standalone
}

export function deviceTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  } catch {
    return 'UTC'
  }
}

function keyBytes(base64url: string): Uint8Array<ArrayBuffer> {
  const padded = base64url.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (base64url.length % 4)) % 4)
  const raw = atob(padded)
  const bytes = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i += 1) bytes[i] = raw.charCodeAt(i)
  return bytes
}

/** A stable id for this browser's subscription, so re-subscribing updates the same document. */
export async function deviceIdFor(endpoint: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(endpoint))
  return Array.from(new Uint8Array(digest).slice(0, 16), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

/** The document the server reads. `nextAt` is the next time the device's clock reads `time`. */
export function pushDocument(subscription: PushSubscriptionJSON, time: string, timeZone: string, now: Date) {
  return {
    endpoint: subscription.endpoint ?? '',
    p256dh: subscription.keys?.p256dh ?? '',
    auth: subscription.keys?.auth ?? '',
    time,
    timeZone,
    nextAt: Timestamp.fromMillis(now.getTime() + msUntil(time, now)),
  }
}

async function currentSubscription(): Promise<PushSubscription | null> {
  const registration = await navigator.serviceWorker.getRegistration()
  return (await registration?.pushManager.getSubscription()) ?? null
}

async function save(db: Firestore, uid: string, subscription: PushSubscription, time: string): Promise<void> {
  const json = subscription.toJSON()
  const id = await deviceIdFor(json.endpoint ?? '')
  // Merge keeps the server's lastSent, so changing the time never sends a second reminder that day.
  await setDoc(
    doc(db, 'users', uid, 'push', id),
    { ...pushDocument(json, time, deviceTimeZone(), new Date()), updatedAt: serverTimestamp() },
    { merge: true },
  )
}

/**
 * Asks for permission (from a tap) and subscribes this device. Resolves to the resulting
 * permission, so the card can say what happened.
 */
export async function enablePush(db: Firestore, uid: string, time: string): Promise<NotificationPermission> {
  const registration = await navigator.serviceWorker.ready
  let subscription = await registration.pushManager.getSubscription()
  if (!subscription) {
    try {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: keyBytes(vapidPublicKey()),
      })
    } catch {
      return Notification.permission === 'granted' ? 'default' : Notification.permission
    }
  }
  await save(db, uid, subscription, time)
  return 'granted'
}

/** Keeps the server's copy current: new time, a new time zone, or a rotated subscription. */
export async function refreshPush(db: Firestore, uid: string, time: string): Promise<boolean> {
  const subscription = await currentSubscription()
  if (!subscription || Notification.permission !== 'granted') return false
  await save(db, uid, subscription, time)
  return true
}

/** Stops reminders on this device: removes the server's document, then the subscription. */
export async function disablePush(db: Firestore, uid: string): Promise<void> {
  const subscription = await currentSubscription()
  if (!subscription) return
  const id = await deviceIdFor(subscription.endpoint)
  // Not awaited: offline, the delete waits for the network. Unsubscribing is enough on its
  // own, because the server deletes a document whose subscription is gone.
  void deleteDoc(doc(db, 'users', uid, 'push', id)).catch(() => undefined)
  await subscription.unsubscribe().catch(() => undefined)
}
