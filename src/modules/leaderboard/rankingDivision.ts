const divisionColors = {
  E: '#94A3B8',
  D: '#CD7F32',
  C: '#CBD5E1',
  B: '#FACC15',
  A: '#34D399',
  S: '#F87171',
  SS: '#EF4444',
  SSS: '#DC2626',
} as const

export type RankingDivision = keyof typeof divisionColors

export function getRankingDivision(mmr: number, rank: number): RankingDivision {
  if (mmr < 1000) return 'E'
  if (mmr < 1050) return 'D'
  if (mmr < 1100) return 'C'
  if (mmr < 1150) return 'B'
  if (rank === 1) return 'SSS'
  if (rank <= 4) return 'SS'
  if (rank <= 10) return 'S'
  return 'A'
}

export { divisionColors }
