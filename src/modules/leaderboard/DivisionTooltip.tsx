import { Tooltip } from '@base-ui/react/tooltip'
import { Info } from 'lucide-react'
import { Fragment } from 'react'
import { divisionColors, type RankingDivision } from './rankingDivision'

const requirements: Record<RankingDivision, string> = {
  E: 'Below 1,000 MMR',
  D: '1,000–1,049 MMR',
  C: '1,050–1,099 MMR',
  B: '1,100–1,149 MMR',
  A: '1,150+ MMR, outside the top 10',
  S: '1,150+ MMR, rank #5–#10',
  SS: '1,150+ MMR, rank #2–#4',
  SSS: '1,150+ MMR, rank #1',
}

export function DivisionTooltip() {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger
        type="button"
        aria-label="Division requirements"
        delay={150}
        className="inline-grid size-5 place-items-center rounded text-[#9eaca3] hover:text-white focus-visible:text-white focus-visible:outline"
      >
        <Info className="size-3.5" aria-hidden="true" />
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Positioner side="bottom" align="start" sideOffset={6} className="z-50">
          <Tooltip.Popup className="max-w-[calc(100vw-1rem)] rounded-lg border border-[#405045] bg-[#141e18] p-3 text-xs text-[#e0e8e2] shadow-lg">
            <p className="mb-2 font-semibold">Ranking divisions</p>
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
              {(Object.keys(requirements) as RankingDivision[]).map((division) => (
                <Fragment key={division}>
                  <dt className="font-mono font-bold" style={{ color: divisionColors[division] }}>{division}</dt>
                  <dd>{requirements[division]}</dd>
                </Fragment>
              ))}
            </dl>
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  )
}
