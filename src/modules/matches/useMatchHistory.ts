import { useEffect, useState } from 'react'
import { getHubGameTypes, hubService, matchService, type Player, type Match } from '../../services/publicDataService'
import { formatDate } from './matchFormatting'
import { errorMessage } from '../common/errorMessage'
import { usePublicHubs } from '../common/usePublicHubs'

export function useMatchHistory() {
  const { hubs, hubId, setHubId, loading: hubsLoading, error: hubsError } = usePublicHubs()
  const [matches, setMatches] = useState<Match[]>([])
  const [roster, setRoster] = useState<Player[]>([])
  const gameTypes = getHubGameTypes(hubs.find((hub) => hub.id === hubId))
  const [gameTypeId, setGameTypeId] = useState('')
  const [playerId, setPlayerId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!hubId) {
      setMatches([])
      return
    }
    let active = true
    setLoading(true)
    setError('')
    Promise.all([
      matchService.getMatches({ hubId, playerId: playerId || undefined, gameTypeId: gameTypeId || undefined }),
      hubService.getRoster(hubId),
    ])
      .then(([result, players]) => {
        if (!active) return
        setMatches(result)
        setRoster(players)
      })
      .catch((cause: unknown) => { if (active) setError(errorMessage(cause)) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [hubId, playerId, gameTypeId])

  const pageError = hubsError || error

  const retry = () => window.location.reload()
  function changeHub(value: string) {
    setHubId(value)
    setPlayerId('')
    setGameTypeId('')
  }

  const matchCards = matches.map((match) => ({
    match,
    playedAt: formatDate(match.playedAt),
    teamOne: match.members.filter((member) => member.teamNumber === 1),
    teamTwo: match.members.filter((member) => member.teamNumber === 2),
  }))

  return { hubs, hubId, changeHub, gameTypes, gameTypeId, setGameTypeId, playerId, setPlayerId, roster, matchCards, loading: hubsLoading || loading, pageError, retry }
}
