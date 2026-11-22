import { useEffect, useState } from 'react'
import { matchService, type Match } from '../../services/publicDataService'
import { formatDate, youtubeWatchUrl } from './matchFormatting'
import { errorMessage } from '../common/errorMessage'
import { usePublicHubs } from '../common/usePublicHubs'

export function useMatchDetails(matchId: string) {
  const { hubs, hubId, setHubId, loading: hubsLoading } = usePublicHubs()
  const [match, setMatch] = useState<Match | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    matchService.getMatchById(matchId)
      .then((result) => { if (active) setMatch(result) })
      .catch((cause: unknown) => { if (active) setError(errorMessage(cause)) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [matchId])

  const hub = hubs.find((item) => item.id === match?.hubId)
  const teams = ([1, 2] as const).map((number) => ({
    number,
    members: match?.members.filter((member) => member.teamNumber === number) ?? [],
    score: number === 1 ? match?.team1Score : match?.team2Score,
    winner: match?.winningTeamNumber === number,
  }))

  return {
    hubs, hubId, setHubId, loading: hubsLoading || loading, error, match, hub, teams,
    playedAt: match ? formatDate(match.playedAt) : '',
    videoUrl: match?.youtubeVideoId ? youtubeWatchUrl(match.youtubeVideoId) : undefined,
  }
}
