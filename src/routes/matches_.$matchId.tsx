import { createFileRoute } from '@tanstack/react-router'
import { MatchDetailsPage } from '../modules/matches/MatchDetailsPage'

export const Route = createFileRoute('/matches_/$matchId')({ component: MatchDetailsRoute })

function MatchDetailsRoute() {
  const { matchId } = Route.useParams()
  return <MatchDetailsPage matchId={matchId} />
}
