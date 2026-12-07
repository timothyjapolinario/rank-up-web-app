import type { CSSProperties } from 'react'
import { divisionColors, type RankingDivision } from './rankingDivision'

export function DivisionBadge({ division }: { division: RankingDivision }) {
  return (
    <span
      className="division-badge"
      data-division={division}
      style={{ '--division-color': divisionColors[division] } as CSSProperties}
    >
      {division === 'SSS' && (
        <span className="division-fire" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      )}
      <span className="sr-only">Division </span>
      <span className="division-label">{division}</span>
    </span>
  )
}
