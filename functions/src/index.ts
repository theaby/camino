import { initializeApp } from 'firebase-admin/app'
import { getFirestore, Timestamp, type QueryDocumentSnapshot } from 'firebase-admin/firestore'
import { logger } from 'firebase-functions'
import { defineSecret } from 'firebase-functions/params'
import { onSchedule } from 'firebase-functions/scheduler'
import webpush from 'web-push'
import { planReminder, REMINDER_MESSAGE } from './schedule'
import { publicKeyFor } from './vapid'

initializeApp()

/** The VAPID private key (base64url), set with `firebase functions:secrets:set VAPID_PRIVATE_KEY`. */
const vapidPrivateKey = defineSecret('VAPID_PRIVATE_KEY')

/** Identifies the sender to push services. Apple accepts an https URL here instead of an email. */
const VAPID_SUBJECT = 'https://theaby.github.io/camino/'
const APP_URL = 'https://theaby.github.io/camino/'
/** A reminder that can't be delivered within this many seconds is no longer useful. */
const TTL_SECONDS = 4 * 60 * 60
/** Reminders handled per run. Anything left over is picked up five minutes later. */
const BATCH = 400

type PushDoc = {
  endpoint?: unknown
  p256dh?: unknown
  auth?: unknown
  time?: unknown
  timeZone?: unknown
  lastSent?: unknown
}

async function handle(snapshot: QueryDocumentSnapshot, now: Date, vapid: { subject: string; publicKey: string; privateKey: string }): Promise<'sent' | 'skipped' | 'dropped'> {
  const data = snapshot.data() as PushDoc
  const userRef = snapshot.ref.parent.parent
  const user = userRef ? await userRef.get() : null
  const plan = planReminder(data, user?.get('lastPractice'), now)
  const endpoint = data.endpoint
  const p256dh = data.p256dh
  const auth = data.auth

  if (plan.kind === 'drop' || typeof endpoint !== 'string' || typeof p256dh !== 'string' || typeof auth !== 'string') {
    await snapshot.ref.delete()
    return 'dropped'
  }
  if (plan.kind === 'skip') {
    await snapshot.ref.update({ nextAt: Timestamp.fromDate(plan.nextAt) })
    return 'skipped'
  }

  try {
    await webpush.sendNotification(
      { endpoint, keys: { p256dh, auth } },
      JSON.stringify({ ...REMINDER_MESSAGE, url: APP_URL }),
      { vapidDetails: vapid, TTL: TTL_SECONDS, urgency: 'normal', topic: 'camino-practice', contentEncoding: 'aes128gcm' },
    )
  } catch (error) {
    const status = (error as { statusCode?: number }).statusCode
    if (status === 404 || status === 410) {
      // The browser dropped this subscription (permission removed, app deleted).
      await snapshot.ref.delete()
      return 'dropped'
    }
    // Try again tomorrow rather than every five minutes.
    logger.warn('Push failed', { status, doc: snapshot.ref.path })
    await snapshot.ref.update({ nextAt: Timestamp.fromDate(plan.nextAt) })
    return 'skipped'
  }
  await snapshot.ref.update({ nextAt: Timestamp.fromDate(plan.nextAt), lastSent: plan.today })
  return 'sent'
}

/** Every five minutes, sends the reminders that are due to people who haven't practiced today. */
export const sendReminders = onSchedule(
  { schedule: 'every 5 minutes', timeZone: 'Etc/UTC', secrets: [vapidPrivateKey], timeoutSeconds: 240, retryCount: 0 },
  async () => {
    const now = new Date()
    const privateKey = vapidPrivateKey.value()
    const vapid = { subject: VAPID_SUBJECT, publicKey: publicKeyFor(privateKey), privateKey }
    const due = await getFirestore()
      .collectionGroup('push')
      .where('nextAt', '<=', Timestamp.fromDate(now))
      .orderBy('nextAt')
      .limit(BATCH)
      .get()
    const counts = { sent: 0, skipped: 0, dropped: 0 }
    for (const snapshot of due.docs) {
      try {
        counts[await handle(snapshot, now, vapid)] += 1
      } catch (error) {
        logger.error('Reminder failed', { doc: snapshot.ref.path, error: String(error) })
      }
    }
    if (due.size > 0) logger.info('Reminders handled', counts)
  },
)
