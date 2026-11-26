import { useEffect, useState } from 'react'
import { hydrateSelectedHubStore, useSelectedHubStore } from '../../stores/selectedHubStore'
import { hubService } from '../../services/publicDataService'
import type { Hub } from '../../services/publicDataService'

import { errorMessage } from './errorMessage'

let cachedHubs: Hub[] | undefined
let hubsRequest: Promise<Hub[]> | undefined

function loadPublicHubs() {
  if (cachedHubs !== undefined) return Promise.resolve(cachedHubs)
  if (!hubsRequest) {
    hubsRequest = hydrateSelectedHubStore()
      .then(() => hubService.getHubs())
      .then((result) => {
        cachedHubs = result
        return result
      })
      .finally(() => { hubsRequest = undefined })
  }
  return hubsRequest
}

export function usePublicHubs() {
  const [hubs, setHubs] = useState<Hub[]>(() => cachedHubs ?? [])
  const hubId = useSelectedHubStore((state) => state.hubId)
  const setHubId = useSelectedHubStore((state) => state.setHubId)
  const reconcileHubId = useSelectedHubStore((state) => state.reconcileHubId)
  const [loading, setLoading] = useState(() => cachedHubs === undefined)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const result = await loadPublicHubs()
        if (!active) return
        setHubs(result)
        reconcileHubId(result.map((hub) => hub.id))
      } catch (cause: unknown) {
        if (active) setError(errorMessage(cause))
      } finally {
        if (active) setLoading(false)
      }
    }

    void load()
    return () => { active = false }
  }, [reconcileHubId])

  return { hubs, hubId, setHubId, loading, error }
}
