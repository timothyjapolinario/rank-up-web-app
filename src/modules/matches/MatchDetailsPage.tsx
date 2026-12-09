import { Link } from '@tanstack/react-router'
import PublicHeader from '../common/PublicHeader'
import { PublicFooter } from '../common/PublicFooter'
import { Alert } from '../common/ui/alert'
import { Badge } from '../common/ui/badge'
import { useMatchDetails } from './useMatchDetails'
import { PlayerLink } from '../players/PlayerLink'

export function MatchDetailsPage({ matchId }: { matchId: string }) {
  const { hubs, hubId, setHubId, loading, error, match, hub, teams, playedAt, videoUrl } = useMatchDetails(matchId)

  return (
    <div className="public-app">
      <PublicHeader hubs={hubs} hubId={hubId} onHubChange={setHubId} />
      <main className="public-main match-detail-main">
        <Link to="/matches" className="back-to-matches">← <span>All matches</span></Link>
        {loading ? (
          <div className="public-state" role="status"><span className="public-spinner" /> Loading match…</div>
        ) : error ? (
          <Alert variant="destructive" className="public-state public-error" role="alert"><strong>Couldn’t load this match</strong><p>{error}</p></Alert>
        ) : !match ? (
          <div className="public-state"><strong>Match not found</strong><p>This match may no longer be publicly available.</p></div>
        ) : (
          <>
            <section className="detail-intro">
              <div className="public-eyebrow"><span /> OFFICIAL MATCH</div>
              <h1>Match report</h1>
              <p>{hub?.name ?? 'RankUp'} <span>·</span> {playedAt} <span>?</span> {match.gameTypeName ?? 'Legacy'}</p>
            </section>
            <section className="match-scoreboard" aria-label="Match score">
              {teams.map(({ number: teamNumber, members, score, winner }) => (
                  <article className={`scoreboard-team ${winner ? 'scoreboard-winner' : ''}`} key={teamNumber}>
                    <span className="public-kicker">TEAM 0{teamNumber}{winner ? ' · WINNER' : ''}</span>
                    <strong className="scoreboard-score">{score}</strong>
                    <div className="scoreboard-members">
                      {members.map((member) => <PlayerLink key={member.id} playerId={member.playerId} displayName={member.displayName} />)}
                    </div>
                  </article>
              ))}
            </section>
            <section className="public-content rating-content">
              <div className="public-section-heading">
                <div><span className="public-kicker">PLAYER PERFORMANCE</span><h2>Rating changes</h2></div>
                <Badge variant="outline" className="official-badge"><i /> COMPLETED</Badge>
              </div>
              <div className="rating-list">
                {match.members.map((member) => (
                  <div className="rating-row" key={member.id}>
                    <div className="rating-player">
                      <span className={`public-player-avatar avatar-${member.teamNumber}`}>{member.displayName.slice(0, 1).toUpperCase()}</span>
                      <div><strong><PlayerLink playerId={member.playerId} displayName={member.displayName} /></strong><small>Team {member.teamNumber} · {member.mmrBefore.toLocaleString()} MMR</small></div>
                    </div>
                    <span className={`rating-change ${member.mmrChange > 0 ? 'rating-positive' : 'rating-negative'}`}>
                      {member.mmrChange > 0 ? '+' : ''}{member.mmrChange.toLocaleString()}
                    </span>
                    <span className="rating-after">{member.mmrAfter.toLocaleString()} <small>MMR</small></span>
                  </div>
                ))}
              </div>
              {videoUrl && (
                <a className="watch-match-button" href={videoUrl} target="_blank" rel="noreferrer">
                  <span aria-hidden="true">▶</span> Watch match on YouTube <span aria-hidden="true">↗</span>
                </a>
              )}
            </section>
            <PublicFooter />
          </>
        )}
      </main>
    </div>
  )
}
