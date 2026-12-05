import { getHubGameTypes, type Hub } from '../../services/publicDataService'
import { useSelectedHubStore } from '../../stores/selectedHubStore'

export function useGameTypeFilter(hub: Hub | undefined) {
  const savedId = useSelectedHubStore((state) => hub && state.gameTypeIds[hub.id])
  const saveGameTypeId = useSelectedHubStore((state) => state.setGameTypeId)
  const gameTypes = getHubGameTypes(hub)
  const gameTypeId = gameTypes.find((type) => type.id === savedId)?.id

  function setGameTypeId(value: string) {
    if (hub) saveGameTypeId(hub.id, value)
  }

  return { gameTypes, gameTypeId, setGameTypeId }
}
