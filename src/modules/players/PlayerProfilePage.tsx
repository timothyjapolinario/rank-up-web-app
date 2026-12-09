import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { playerService } from '../../services/publicDataService'
import PublicHeader from '../common/PublicHeader'
import { PublicFooter } from '../common/PublicFooter'
import { errorMessage } from '../common/errorMessage'
import { Alert } from '../common/ui/alert'
import { Button } from '../common/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../common/ui/table'
import { usePublicHubs } from '../common/usePublicHubs'
import { MatchCard } from '../matches/MatchCard'

function formatWinRate(wins: number, matches: number) {
  return matches ? `${Math.round(100 * wins / matches)}%` : '—'
}

export function PlayerProfilePage({ playerId }: { playerId: string }) {
  const { hubs, hubId, setHubId } = usePublicHubs()
  const profile = useQuery({
    queryKey: ['public-player', playerId],
    queryFn: () => playerService.getProfile(playerId),
  })
  const player = profile.data

  return <div className="public-app">
    <PublicHeader hubs={hubs} hubId={hubId} onHubChange={setHubId} />
    <main className="public-main match-detail-main">
      <Link to="/" className="back-to-matches">← <span>Leaderboard</span></Link>
      {profile.isPending ? (
        <div className="public-state" role="status"><span className="public-spinner" /> Loading player…</div>
      ) : profile.isError ? (
        <Alert variant="destructive" className="public-state public-error" role="alert">
          <strong>Couldn’t load this player</strong><p>{errorMessage(profile.error)}</p>
          <Button className="public-button" onClick={() => void profile.refetch()}>Try again</Button>
        </Alert>
      ) : !player ? (
        <div className="public-state"><strong>Player not found</strong><p>This profile may no longer be publicly available.</p></div>
      ) : <>
        <section className="detail-intro">
          <h1>{player.displayName}</h1>
          {player.hubName && <p>{player.hubName}</p>}
        </section>
        <dl className="player-profile-stats" aria-label="Overall record">
          <div><dt>Matches</dt><dd>{player.matches.length}</dd></div>
          <div><dt>Wins</dt><dd>{player.wins}</dd></div>
          <div><dt>Losses</dt><dd>{player.matches.length - player.wins}</dd></div>
          <div><dt>Win rate</dt><dd>{formatWinRate(player.wins, player.matches.length)}</dd></div>
        </dl>
        {player.gameTypeRecords.length > 0 && <section className="public-content rating-content">
          <div className="public-section-heading"><h2>Record by game type</h2></div>
          <Table className="player-record-table" aria-label="Record by game type">
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Game type</TableHead><TableHead scope="col">MMR</TableHead><TableHead scope="col">Matches</TableHead>
                <TableHead scope="col">Wins</TableHead><TableHead scope="col">Losses</TableHead><TableHead scope="col">Win rate</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {player.gameTypeRecords.map((record) => <TableRow key={record.gameTypeId}>
                <th scope="row">{record.name}</th>
                <TableCell className="player-record-mmr">{record.currentMMR?.toLocaleString() ?? '—'}</TableCell>
                <TableCell>{record.matches}</TableCell>
                <TableCell>{record.wins}</TableCell>
                <TableCell>{record.matches - record.wins}</TableCell>
                <TableCell>
                  <div className="player-record-win-rate">
                    {record.matches > 0 && <span className="player-record-win-track" aria-hidden="true">
                      <span style={{ width: `${100 * record.wins / record.matches}%` }} />
                    </span>}
                    <span>{formatWinRate(record.wins, record.matches)}</span>
                  </div>
                </TableCell>
              </TableRow>)}
            </TableBody>
          </Table>
        </section>}
        <section className="public-content rating-content">
          <div className="public-section-heading"><h2>Match history</h2></div>
          {player.matches.length ? (
            <div className="match-list">
              {player.matches.map((match) => <MatchCard key={match.id} match={match} playerId={playerId} />)}
            </div>
          ) : <div className="public-state"><strong>No official matches yet</strong></div>}
        </section>
      </>}
      <PublicFooter />
    </main>
  </div>
}
