import { Link } from '@tanstack/react-router'
import PublicHeader from '../common/PublicHeader'
import { PublicFooter } from '../common/PublicFooter'
import { SearchableSelect } from '../common/ui/searchable-select'
import { Button } from '../common/ui/button'
import { Alert } from '../common/ui/alert'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../common/ui/table'
import { useLeaderboard } from './useLeaderboard'
import { PlayerLink } from '../players/PlayerLink'
import { DivisionBadge } from './DivisionBadge'
import { DivisionTooltip } from './DivisionTooltip'

export function LeaderboardPage() {
  const { hubs, hubId, setHubId, selectedHub, loading, pageError, rankedPlayers, retry, gameTypes, gameTypeId, setGameTypeId, playerId, setPlayerId, roster } = useLeaderboard()

  return (
    <div className="public-app">
      <PublicHeader hubs={hubs} hubId={hubId} onHubChange={setHubId} />
      <main className="public-main">
        <section className="public-hero">
          <div className="public-eyebrow"><span /> THE RANKINGS</div>
          <h1>Earn your place.</h1>
          <p>Every game counts. See who’s rising to the top at {selectedHub?.name ?? 'your hub'}.</p>
        </section>

        <section className="public-content" aria-labelledby="leaderboard-title">
          <div className="public-section-heading leaderboard-heading">
            <div>
              <span className="public-kicker">SEASON STANDINGS</span>
              <h2 id="leaderboard-title">Leaderboard</h2>
            </div>
            <div className="match-filters">
              {gameTypes.length > 0 && <div className="public-filter">
                <span>GAME TYPE</span>
                <SearchableSelect label="Game type" value={gameTypeId} onChange={setGameTypeId}
                  options={gameTypes.map((type) => ({ value: type.id, label: type.name }))} />
              </div>}
              <div className="public-filter">
                <span>PLAYER</span>
                <SearchableSelect label="Player" value={playerId} onChange={setPlayerId}
                  options={[{ value: '', label: 'All players' }, ...roster.map((player) => ({ value: player.id, label: player.displayName }))]} />
              </div>
            </div>
          </div>

          {loading ? (
            <div className="public-state" role="status"><span className="public-spinner" /> Loading leaderboard…</div>
          ) : pageError ? (
            <Alert variant="destructive" className="public-state public-error" role="alert">
              <strong>Couldn’t load the leaderboard</strong>
              <p>{pageError}</p>
              <Button className="public-button" onClick={retry}>Try again</Button>
            </Alert>
          ) : !hubs.length ? (
            <div className="public-state"><strong>No hubs published yet</strong><p>Check back when the first hub is ready.</p></div>
          ) : !rankedPlayers.length ? (
            <div className="public-state">
              <strong>{playerId ? 'No ranked results for this player' : 'No ranked players yet'}</strong>
              <p>{playerId ? 'Try another player or clear the player filter.' : 'Official match results will bring the leaderboard to life.'}</p>
            </div>
          ) : (
            <div className="leaderboard-wrap">
              <Table className="leaderboard-table">
                <TableHeader>
                  <TableRow>
                    <TableHead scope="col">
                      <span className="inline-flex items-center gap-1">RANK <DivisionTooltip /></span>
                    </TableHead>
                    <TableHead scope="col">PLAYER</TableHead>
                    <TableHead scope="col">MMR</TableHead>
                    <TableHead scope="col">W</TableHead>
                    <TableHead scope="col">L</TableHead>
                    <TableHead scope="col">WIN RATE</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rankedPlayers.map(({ player, rank, division, winRate }, index) => (
                    <TableRow key={player.playerId} className={rank === 1 ? 'leaderboard-top' : ''}>
                      <TableCell>
                        <div className="inline-flex items-center gap-3">
                          <span className={`leaderboard-rank ${rank <= 3 ? `rank-${rank}` : ''}`}>{String(rank).padStart(2, '0')}</span>
                          <DivisionBadge division={division} />
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="public-player">
                          <span className={`public-player-avatar avatar-${index % 5}`}>{player.displayName.slice(0, 1).toUpperCase()}</span>
                          <strong><PlayerLink playerId={player.playerId} displayName={player.displayName} /></strong>
                          {rank === 1 && <span className="leader-crown">TOP PLAYER</span>}
                        </div>
                      </TableCell>
                      <TableCell><strong className="public-mmr">{player.currentMMR.toLocaleString()}</strong></TableCell>
                      <TableCell className="record-win">{player.wins}</TableCell>
                      <TableCell className="record-loss">{player.losses}</TableCell>
                      <TableCell><span className="public-winrate">{winRate}</span><span className="record-total">{player.totalMatches} matches</span></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
          <div className="leaderboard-footer">
            <span><i /> Official completed matches only</span>
            <Link to="/matches">View match history <span aria-hidden="true">→</span></Link>
          </div>
        </section>
        <PublicFooter />
      </main>
    </div>
  )
}
