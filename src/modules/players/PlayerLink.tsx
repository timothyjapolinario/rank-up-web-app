import { Link } from '@tanstack/react-router'

export function PlayerLink({ playerId, displayName }: { playerId: string; displayName: string }) {
  return <Link className="public-player-link" to="/players/$playerId" params={{ playerId }}>{displayName}</Link>
}
