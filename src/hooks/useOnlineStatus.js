import { useSyncExternalStore } from 'react'

// Group project v1.1 · Setup lead 2415455
// navigator.onLine lives outside React: subscribe to its events, read its value.
function subscribe(callback) {
  window.addEventListener('online', callback)
  window.addEventListener('offline', callback)
  return () => {
    window.removeEventListener('online', callback)
    window.removeEventListener('offline', callback)
  }
}

export function useOnlineStatus() {
  return useSyncExternalStore(subscribe, () => navigator.onLine, () => true)
}
