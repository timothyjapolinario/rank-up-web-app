import { useEffect, useState } from 'react'
import { sessionService, type MatchSession } from '../../services/publicDataService'
import { errorMessage } from '../common/errorMessage'

export function useSessions(hubId: string) {
  const [sessions, setSessions] = useState<MatchSession[]>()
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    sessionService.getSessions(hubId)
      .then((result) => { if (active) setSessions(result) })
      .catch((cause: unknown) => { if (active) setError(errorMessage(cause)) })
    return () => { active = false }
  }, [hubId])

  return { sessions, error }
}
