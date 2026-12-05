import { useEffect, useState } from 'react'
import { hubService, matchService, type Player, type Match } from '../../services/publicDataService'
import { formatDate } from './matchFormatting'
import { errorMessage } from '../common/errorMessage'
import { useGameTypeFilter } from '../common/useGameTypeFilter'
import { usePublicHubs } from '../common/usePublicHubs'

export function useMatchHistory() {
  const { hubs, hubId, setHubId, loading: hubsLoading, error: hubsError } = usePublicHubs()
  const [matches, setMatches] = useState<Match[]>([])
  const [roster, setRoster] = useState<Player[]>([])
  const selectedHub = hubs.find((hub) => hub.id === hubId)
  const selectedHubId = selectedHub?.id
  const { gameTypes, gameTypeId = '', setGameTypeId } = useGameTypeFilter(selectedHub)
  const [playerId, setPlayerId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!selectedHubId) {
      setMatches([])
      return
    }
    let active = true
    setLoading(true)
    setError('')
    Promise.all([
      matchService.getMatches({ hubId: selectedHubId, playerId: playerId || undefined, gameTypeId: gameTypeId || undefined }),
      hubService.getRoster(selectedHubId),
    ])
      .then(([result, players]) => {
        if (!active) return
        setMatches(result)
        setRoster(players)
      })
      .catch((cause: unknown) => { if (active) setError(errorMessage(cause)) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [selectedHubId, playerId, gameTypeId])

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

  return { hubs, hubId, changeHub, gameTypes, gameTypeId, setGameTypeId, playerId, setPlayerId, roster, matchCards, loading: hubsLoading || loading, pageError, retry }
}
