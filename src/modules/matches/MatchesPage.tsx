import { MatchCard } from './MatchCard'
import PublicHeader from '../common/PublicHeader'
import { PublicFooter } from '../common/PublicFooter'
import { Alert } from '../common/ui/alert'
import { Button } from '../common/ui/button'
import { SearchableSelect } from '../common/ui/searchable-select'
import { useMatchHistory } from './useMatchHistory'

export function MatchesPage() {
  const { hubs, hubId, changeHub, gameTypes, gameTypeId, setGameTypeId, playerId, setPlayerId, roster, matches, loading, pageError, retry } = useMatchHistory()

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
          ) : !matches.length ? (
            <div className="public-state"><strong>No official matches found</strong><p>Try another player or check back after the next match.</p></div>
          ) : (
            <div className="match-list">
              {matches.map((match) => <MatchCard key={match.id} match={match} />)}
            </div>
          )}
          <PublicFooter />
        </section>
      </main>
    </div>
  )
}
