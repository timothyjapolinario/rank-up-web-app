import { CalendarDays } from 'lucide-react'
import type { MatchSession } from '../../services/publicDataService'
import PublicHeader from '../common/PublicHeader'
import { PublicFooter } from '../common/PublicFooter'
import { Alert } from '../common/ui/alert'
import { Badge } from '../common/ui/badge'
import { Button } from '../common/ui/button'
import { usePublicHubs } from '../common/usePublicHubs'
import { formatDate } from '../matches/matchFormatting'
import { useSessions } from './useSessions'

const statusLabels = { 1: 'Scheduled', 2: 'Completed', 3: 'Cancelled' } as const

export function SessionsPage() {
  const { hubs, hubId, setHubId, loading, error } = usePublicHubs()

  return (
    <div className="public-app">
      <PublicHeader hubs={hubs} hubId={hubId} onHubChange={setHubId} />
      <main className="public-main">
        <section className="public-content public-sessions">
          <h1>Sessions</h1>
          {error ? <SessionsError error={error} />
            : loading ? <LoadingSessions />
            : hubId ? <HubSessions key={hubId} hubId={hubId} />
            : <p className="public-state">No hubs published yet.</p>}
          <PublicFooter />
        </section>
      </main>
    </div>
  )
}

function LoadingSessions() {
  return <div className="public-state" role="status"><span className="public-spinner" /> Loading sessions…</div>
}

function SessionsError({ error }: { error: string }) {
  return (
    <Alert variant="destructive" className="public-state public-error" role="alert">
      <strong>Couldn’t load sessions</strong><p>{error}</p>
      <Button className="public-button" onClick={() => window.location.reload()}>Try again</Button>
    </Alert>
  )
}

function HubSessions({ hubId }: { hubId: string }) {
  const { sessions, error } = useSessions(hubId)
  if (error) return <SessionsError error={error} />
  if (!sessions) return <LoadingSessions />

  const now = Date.now()
  const upcoming: MatchSession[] = []
  const other: MatchSession[] = []
  for (const session of sessions) {
    const group = session.status === 1 && Date.parse(session.scheduledAt) >= now ? upcoming : other
    group.push(session)
  }
  const byDate = (left: MatchSession, right: MatchSession) => Date.parse(left.scheduledAt) - Date.parse(right.scheduledAt)

  return (
    <div className="grid gap-5">
      <SessionList title="Upcoming sessions" empty="No upcoming sessions." sessions={upcoming.sort(byDate)} />
      <SessionList title="Other sessions" empty="No other sessions." sessions={other.sort((left, right) => byDate(right, left))} />
    </div>
  )
}

function SessionList({ title, empty, sessions }: { title: string; empty: string; sessions: MatchSession[] }) {
  return (
    <section className="public-session-panel">
      <h2>{title}</h2>
      {sessions.length ? (
        <ul>
          {sessions.map((session) => {
            const label = statusLabels[session.status]
            return (
              <li key={session.id} className="public-session-row">
                <span className="public-session-icon"><CalendarDays size={18} aria-hidden="true" /></span>
                <div className="grid min-w-0 flex-1 gap-1">
                  <strong>{session.name}</strong>
                  <time dateTime={session.scheduledAt}>{formatDate(session.scheduledAt)}</time>
                </div>
                <Badge variant="outline" className={`status-tag status-${label.toLowerCase()}`}><span />{label}</Badge>
              </li>
            )
          })}
        </ul>
      ) : <p>{empty}</p>}
    </section>
  )
}

