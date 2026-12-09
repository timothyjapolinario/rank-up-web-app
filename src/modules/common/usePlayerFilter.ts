import type { Hub } from '../../services/publicDataService'
import { useSelectedHubStore } from '../../stores/selectedHubStore'

export function usePlayerFilter(hub: Hub | undefined) {
  const playerId = useSelectedHubStore((state) => hub && state.playerIds[hub.id]) ?? ''
  const savePlayerId = useSelectedHubStore((state) => state.setPlayerId)

  function setPlayerId(value: string) {
    if (hub) savePlayerId(hub.id, value)
  }

  return { playerId, setPlayerId }
}
