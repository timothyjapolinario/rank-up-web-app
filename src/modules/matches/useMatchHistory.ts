import { useEffect, useState } from 'react'
import { leaderboardService, matchService, type LeaderboardEntry, type Match } from '../../services/publicDataService'
import { formatDate } from './matchFormatting'
import { errorMessage } from '../common/errorMessage'
import { usePublicHubs } from '../common/usePublicHubs'

export function useMatchHistory() {
  const { hubs, hubId, setHubId, loading: hubsLoading, error: hubsError } = usePublicHubs()
  const [matches, setMatches] = useState<Match[]>([])
  const [roster, setRoster] = useState<LeaderboardEntry[]>([])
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
      matchService.getMatches({ hubId, playerId: playerId || undefined }),
      leaderboardService.getLeaderboard(hubId),
    ])
      .then(([result, players]) => {
        if (!active) return
        setMatches(result)
        setRoster(players)
      })
      .catch((cause: unknown) => { if (active) setError(errorMessage(cause)) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [hubId, playerId])

  const pageError = hubsError || error

  const retry = () => window.location.reload()
  function changeHub(value: string) {
    setHubId(value)
    setPlayerId('')
  }

  const matchCards = matches.map((match) => ({
    match,
    playedAt: formatDate(match.playedAt),
    teamOne: match.members.filter((member) => member.teamNumber === 1),
    teamTwo: match.members.filter((member) => member.teamNumber === 2),
  }))

  return { hubs, hubId, changeHub, playerId, setPlayerId, roster, matchCards, loading: hubsLoading || loading, pageError, retry }
}
