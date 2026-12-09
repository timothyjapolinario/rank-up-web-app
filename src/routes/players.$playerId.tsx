import { createFileRoute } from '@tanstack/react-router'
import { PlayerProfilePage } from '../modules/players/PlayerProfilePage'

export const Route = createFileRoute('/players/$playerId')({
  component: PlayerProfileRoute,
})

function PlayerProfileRoute() {
  const { playerId } = Route.useParams()
  return <PlayerProfilePage playerId={playerId} />
}
