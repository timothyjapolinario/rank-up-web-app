import { useEffect, useState } from 'react'
import { leaderboardService, type LeaderboardEntry } from '../../services/publicDataService'
import { errorMessage } from '../common/errorMessage'
import { useGameTypeFilter } from '../common/useGameTypeFilter'
import { usePublicHubs } from '../common/usePublicHubs'
import { getRankingDivision } from './rankingDivision'

function rankPlayers(players: LeaderboardEntry[]) {
  let previousMMR: number | undefined
  let rank = 0

  return players.map((player, index) => {
    if (index === 0 || player.currentMMR !== previousMMR) rank = index + 1
    previousMMR = player.currentMMR
    return {
      player,
      rank,
      division: getRankingDivision(player.currentMMR, rank),
      winRate: `${Math.round(player.winRate * 100)}%`,
    }
  })
}

export function useLeaderboard() {
  const { hubs, hubId, setHubId, loading: hubsLoading, error: hubsError } = usePublicHubs()
  const selectedHub = hubs.find((hub) => hub.id === hubId)
  const { gameTypes, gameTypeId: selectedGameTypeId, setGameTypeId } = useGameTypeFilter(selectedHub)
  const gameTypeId = selectedGameTypeId
    ?? gameTypes.find((type) => type.name === 'Legacy')?.id
    ?? gameTypes[0]?.id
  const [players, setPlayers] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!hubId || !gameTypeId) return
    let active = true
    setLoading(true)
    setError('')
    leaderboardService.getLeaderboard(hubId, gameTypeId)
      .then((result) => { if (active) setPlayers(result) })
      .catch((cause: unknown) => { if (active) setError(errorMessage(cause)) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [hubId, gameTypeId])
  const pageError = hubsError || error
  const rankedPlayers = rankPlayers(players)

  const retry = () => window.location.reload()
  return {
    hubs, hubId, setHubId, selectedHub, loading: hubsLoading || loading,
    pageError, rankedPlayers, retry, gameTypes, gameTypeId, setGameTypeId,
  }
}
