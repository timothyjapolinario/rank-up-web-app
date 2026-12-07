import { Info } from 'lucide-react'
import { Fragment, useState } from 'react'
import { createStore, useStore } from 'zustand'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/modules/common/ui/tooltip'
import { divisionColors, type RankingDivision } from './rankingDivision'

const requirements: Record<RankingDivision, string> = {
  E: 'Below 1,000 MMR',
  D: '1,000–1,049 MMR',
  C: '1,050–1,099 MMR',
  B: '1,100–1,149 MMR',
  A: '1,150+ MMR, outside the top 5',
  S: '1,150+ MMR, rank #4–#5',
  SS: '1,150+ MMR, rank #2–#3',
  SSS: '1,150+ MMR, rank #1',
}

export function DivisionTooltip() {
  const [tooltipStore] = useState(() => createStore(() => ({ open: false })))
  const open = useStore(tooltipStore, (state) => state.open)

  return (
    <TooltipProvider delay={150}>
      <Tooltip open={open} onOpenChange={(nextOpen) => tooltipStore.setState({ open: nextOpen })}>
        <TooltipTrigger
          type="button"
          aria-label="Division requirements"
          closeOnClick={false}
          onClick={() => tooltipStore.setState((state) => ({ open: !state.open }))}
          className="inline-grid size-5 place-items-center rounded text-[#9eaca3] hover:text-white focus-visible:text-white focus-visible:outline pointer-coarse:size-8"
        >
          <Info className="size-3.5" aria-hidden="true" />
        </TooltipTrigger>
        <TooltipContent
          side="bottom"
          align="start"
          sideOffset={6}
          className="max-w-[calc(100vw-1rem)] rounded-lg border border-[#405045] bg-[#141e18] p-3 text-[#e0e8e2] shadow-lg"
        >
          <p className="mb-2 font-semibold">Ranking divisions</p>
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
            {(Object.keys(requirements) as RankingDivision[]).map((division) => (
              <Fragment key={division}>
                <dt className="font-mono font-bold" style={{ color: divisionColors[division] }}>{division}</dt>
                <dd>{requirements[division]}</dd>
              </Fragment>
            ))}
          </dl>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
