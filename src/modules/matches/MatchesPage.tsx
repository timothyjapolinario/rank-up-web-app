import { Link } from '@tanstack/react-router'
import PublicHeader from '../common/PublicHeader'
import { PublicFooter } from '../common/PublicFooter'
import { Alert } from '../common/ui/alert'
import { Badge } from '../common/ui/badge'
import { Button } from '../common/ui/button'
import { SearchableSelect } from '../common/ui/searchable-select'
import { useMatchHistory } from './useMatchHistory'

export function MatchesPage() {
  const { hubs, hubId, changeHub, gameTypes, gameTypeId, setGameTypeId, playerId, setPlayerId, roster, matchCards, loading, pageError, retry } = useMatchHistory()

  return (
    <div className="public-app">
      <PublicHeader hubs={hubs} hubId={hubId} onHubChange={changeHub} />
      <main className="public-main">
        <section className="public-hero matches-hero">
          <div className="public-eyebrow"><span /> OFFICIAL RESULTS</div>
          <h1>Every point matters.</h1>
          <p>Relive the matchups, results, and rating swings from the court.</p>
        </section>
        <section className="public-content">
          <div className="public-section-heading matches-heading">
            <div><span className="public-kicker">THE RECORD</span><h2>Match history</h2></div>
            <div className="match-filters">
              <div className="public-filter">
                <span>GAME TYPE</span>
                <SearchableSelect label="Game type" value={gameTypeId} onChange={setGameTypeId}
                  options={[{ value: '', label: 'All game types' }, ...gameTypes.map((type) => ({ value: type.id, label: type.name }))]} />
              </div>
              <div className="public-filter">
                <span>PLAYER</span>
                <SearchableSelect label="Player" value={playerId} onChange={setPlayerId}
                  options={[{ value: '', label: 'All players' }, ...roster.map((player) => ({ value: player.id, label: player.displayName }))]} />
              </div>
            </div>
          </div>
          {loading ? (
            <div className="public-state" role="status"><span className="public-spinner" /> Loading matches…</div>
          ) : pageError ? (
            <Alert variant="destructive" className="public-state public-error" role="alert">
              <strong>Couldn’t load match history</strong><p>{pageError}</p>
              <Button className="public-button" onClick={retry}>Try again</Button>
            </Alert>
          ) : !hubs.length ? (
            <div className="public-state"><strong>No hubs published yet</strong><p>Check back when the first hub is ready.</p></div>
          ) : !matchCards.length ? (
            <div className="public-state"><strong>No official matches found</strong><p>Try another player or check back after the next match.</p></div>
          ) : (
            <div className="match-list">
              {matchCards.map(({ match, playedAt, teamOne, teamTwo }) => (
                  <Link
                    className="public-match-card"
                    to="/matches/$matchId"
                    params={{ matchId: match.id }}
                    key={match.id}
                  >
                    <div className="match-card-meta">
                      <span className="match-date-label">{playedAt} ? {match.gameTypeName ?? 'Legacy'}</span>
                      <Badge variant="outline" className="official-badge"><i /> OFFICIAL</Badge>
                    </div>
                    <div className="match-card-content">
                      <div className={`match-team ${match.winningTeamNumber === 1 ? 'match-team-winner' : ''}`}>
                        <div className="match-team-names">{teamOne.map((member) => <span key={member.id}>{member.displayName}</span>)}</div>
                        <span className={`match-score ${match.winningTeamNumber === 1 ? 'score-winner' : ''}`}>{match.team1Score}</span>
                      </div>
                      <div className="match-versus">VS</div>
                      <div className={`match-team match-team-right ${match.winningTeamNumber === 2 ? 'match-team-winner' : ''}`}>
                        <span className={`match-score ${match.winningTeamNumber === 2 ? 'score-winner' : ''}`}>{match.team2Score}</span>
                        <div className="match-team-names">{teamTwo.map((member) => <span key={member.id}>{member.displayName}</span>)}</div>
                      </div>
                    </div>
                    <div className="match-card-footer">
                      <span>TEAM {match.winningTeamNumber} VICTORY</span>
                      <span className="match-details-link">Match details <b aria-hidden="true">↗</b></span>
                    </div>
                  </Link>
              ))}
            </div>
          )}
          <PublicFooter />
        </section>
      </main>
    </div>
  )
}
