import { Link } from '@tanstack/react-router'
import type { Match } from '../../services/publicDataService'
import { PlayerLink } from '../players/PlayerLink'
import { Badge } from '../common/ui/badge'
import { formatDate } from './matchFormatting'

export function MatchCard({ match, playerId }: { match: Match; playerId?: string }) {
  const player = match.members.find((member) => member.playerId === playerId)
  const mmrChange = player?.mmrChange
  const ratingChange = typeof mmrChange === 'number' ? ` · ${mmrChange > 0 ? '+' : ''}${mmrChange} MMR` : ''
  const result = player
    ? `${player.teamNumber === match.winningTeamNumber ? 'Win' : 'Loss'}${ratingChange}`
    : `TEAM ${match.winningTeamNumber} VICTORY`

  return <article className="public-match-card">
    <div className="match-card-meta">
      <span className="match-date-label">{formatDate(match.playedAt)} · {match.gameTypeName ?? 'Legacy'}</span>
      <Badge variant="outline" className="official-badge"><i /> OFFICIAL</Badge>
    </div>
    <div className="match-card-content">
      {([1, 2] as const).map((team) => {
        const winner = match.winningTeamNumber === team
        return <div className="contents" key={team}>
          {team === 2 && <div className="match-versus">VS</div>}
          <div className={`match-team ${team === 2 ? 'match-team-right' : ''} ${winner ? 'match-team-winner' : ''}`}>
            <div className="match-team-names">
              {match.members.filter((member) => member.teamNumber === team).map((member) => (
                <PlayerLink key={member.id} playerId={member.playerId} displayName={member.displayName} />
              ))}
            </div>
            <span className={`match-score ${winner ? 'score-winner' : ''} ${team === 2 ? 'order-first' : ''}`}>
              {team === 1 ? match.team1Score : match.team2Score}
            </span>
          </div>
        </div>
      })}
    </div>
    <div className="match-card-footer">
      <span>{result}</span>
      <Link className="match-details-link" to="/matches/$matchId" params={{ matchId: match.id }}>
        Match details <b aria-hidden="true">↗</b>
      </Link>
    </div>
  </article>
}
