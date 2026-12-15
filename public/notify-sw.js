// Shows a practice reminder sent by Camino's server. Safari requires every push to show a
// notification, so the server decides whether to send one, not this worker.
self.addEventListener('push', (event) => {
  let data = {}
  try {
    data = event.data ? event.data.json() : {}
  } catch {
    data = {}
  }
  const scope = self.registration.scope
  event.waitUntil(
    self.registration.showNotification(data.title || 'Time for Spanish', {
      body: data.body || 'A short lesson or a review keeps your streak going.',
      icon: `${scope}icons/icon-192.png`,
      badge: `${scope}icons/icon-192.png`,
      tag: 'camino-practice',
      data: { url: scope },
    }),
  )
})

// Tapping a Camino reminder opens Camino, or brings an open Camino window to the front.
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const scope = self.registration.scope
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windows) => {
      const open = windows.find((client) => client.url.startsWith(scope))
      if (open) return open.focus()
      return self.clients.openWindow(scope)
    }),
  )
})
