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
