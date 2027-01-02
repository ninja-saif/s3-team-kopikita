import { useOnlineStatus } from '../hooks/useOnlineStatus.js'

// Group project v1.1 · Setup lead 2415455
// Shown under the header while the phone is offline.
function OfflineBanner() {
  const online = useOnlineStatus()
  if (online) return null
  return (
    <p className="offline-banner" role="status">
      You are offline. You see what was loaded on your last visit. Changes are
      saved on this phone and sent when you reconnect.
    </p>
  )
}

export default OfflineBanner
