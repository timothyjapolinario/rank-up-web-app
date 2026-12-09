export interface GameType {
  id: string
  name: string
  isArchived: boolean
}

const legacyGameType = { id: 'legacy', name: 'Legacy', isArchived: true }

export function getHubGameTypes(hub: Hub | undefined): GameType[] {
  return hub ? hub.gameTypes ?? [legacyGameType] : []
}

export interface Hub {
  gameTypes?: GameType[]
  id: string
  name: string
  location: string
  isActive: boolean
  createdAt: string
}

export interface MatchMember {
  id: string
  playerId: string
  displayName: string
  teamNumber: 1 | 2
  mmrBefore: number
  mmrChange: number
  mmrAfter: number
}

export interface Match {
  gameTypeId?: string
  gameTypeName?: string
  id: string
  hubId: string
  playedAt: string
  team1Score: number
  team2Score: number
  winningTeamNumber: 1 | 2
  status: 'Completed'
  isOfficial: true
  youtubeVideoId: string | null
  createdAt: string
  updatedAt: string
  members: MatchMember[]
}

export interface MatchSession {
  id: string
  hubId: string
  name: string
  scheduledAt: string
  status: 1 | 2 | 3
}

export interface Player {
  ratings?: { gameTypeId: string; currentMMR: number }[]
  id: string
  hubId: string
  displayName: string
  avatarUrl: string | null
  currentMMR: number
  wins: number
  losses: number
  totalMatches: number
  winRate: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface LeaderboardEntry {
  playerId: string
  hubId: string
  displayName: string
  currentMMR: number
  wins: number
  losses: number
  totalMatches: number
  winRate: number
}

export interface MatchFilters {
  gameTypeId?: string
  hubId?: string
  playerId?: string
}

export interface HubService {
  getHubs(): Promise<Hub[]>
  getRoster(hubId: string): Promise<Player[]>
}

export interface LeaderboardService {
  getLeaderboard(hubId: string, gameTypeId: string): Promise<LeaderboardEntry[]>
}

export interface MatchService {
  getMatches(filters?: MatchFilters): Promise<Match[]>
  getMatchById(matchId: string): Promise<Match | null>
}

interface PublicDataset {
  sessions?: MatchSession[]
  hubs: Hub[]
  players: Player[]
  matches: Match[]
}

const PUBLIC_DATA_URL = import.meta.env.VITE_PUBLIC_DATA_URL || 'https://data.timothy-apolinario.com/public.json'
const PUBLIC_DATA_ERROR = 'Public data unavailable to load.'

function validatePublicDataset(data: unknown): PublicDataset {
  if (
    typeof data !== 'object' ||
    data === null ||
    !('hubs' in data) ||
    !Array.isArray(data.hubs) ||
    !('players' in data) ||
    !Array.isArray(data.players) ||
    !('matches' in data) ||
    !Array.isArray(data.matches) ||
    ('sessions' in data && !Array.isArray(data.sessions))
  ) {
    throw new Error(PUBLIC_DATA_ERROR)
  }

  return data as PublicDataset
}

async function getPublicDataset(): Promise<PublicDataset> {
  const dataUrl = import.meta.env.DEV ? '/test-data/public.json' : PUBLIC_DATA_URL
  try {
    const response = await fetch(dataUrl, { cache: 'no-store' })
    if (!response.ok) {
      throw new Error(`Public data request failed with status ${response.status}.`)
    }

    const data: unknown = await response.json()
    return validatePublicDataset(data)
  } catch (cause) {
    console.error('Failed to load public data.', cause)
    throw new Error(PUBLIC_DATA_ERROR)
  }
}

export const hubService: HubService = {
  async getHubs() {
    const dataset = await getPublicDataset()
    return dataset.hubs.filter((hub) => hub.isActive)
  },
  async getRoster(hubId) {
    const dataset = await getPublicDataset()
    return dataset.players
      .filter((player) => player.hubId === hubId && player.isActive)
      .sort((left, right) => left.displayName.localeCompare(right.displayName))
  },
}

export const leaderboardService: LeaderboardService = {
  async getLeaderboard(hubId, gameTypeId) {
    const dataset = await getPublicDataset()
    const stats = new Map<string, { wins: number; losses: number }>()
    for (const match of dataset.matches) {
      if (match.hubId !== hubId || !match.isOfficial || match.status !== 'Completed' ||
          (match.gameTypeId ?? legacyGameType.id) !== gameTypeId) continue
      for (const member of match.members) {
        const record = stats.get(member.playerId) ?? { wins: 0, losses: 0 }
        if (member.teamNumber === match.winningTeamNumber) record.wins++
        else record.losses++
        stats.set(member.playerId, record)
      }
    }

    return dataset.players
      .filter((player) => player.hubId === hubId && player.isActive)
      .flatMap((player) => {
        if (!player.ratings && gameTypeId === legacyGameType.id) return [player]
        const rating = player.ratings?.find((item) => item.gameTypeId === gameTypeId)
        const record = stats.get(player.id)
        if (!rating || !record) return []
        const totalMatches = record.wins + record.losses
        return [{ ...player, ...record, currentMMR: rating.currentMMR, totalMatches, winRate: record.wins / totalMatches }]
      })
      .sort(
        (left, right) =>
          right.currentMMR - left.currentMMR ||
          right.wins - left.wins ||
          left.displayName.localeCompare(right.displayName) ||
          left.id.localeCompare(right.id),
      )
      .map(({ id, ...player }) => ({ ...player, playerId: id }))
  },
}

function getPublicMatches(dataset: PublicDataset, filters: MatchFilters = {}) {
  return dataset.matches
    .filter(
      (match) =>
        match.isOfficial &&
        match.status === 'Completed' &&
        (!filters.hubId || match.hubId === filters.hubId) &&
        (!filters.gameTypeId || (match.gameTypeId ?? legacyGameType.id) === filters.gameTypeId) &&
        (!filters.playerId ||
          match.members.some((member) => member.playerId === filters.playerId)),
    )
    .sort(
      (left, right) =>
        right.playedAt.localeCompare(left.playedAt) ||
        right.id.localeCompare(left.id),
    )
}

export const matchService: MatchService = {
  async getMatches(filters) {
    return getPublicMatches(await getPublicDataset(), filters)
  },
  async getMatchById(matchId) {
    const dataset = await getPublicDataset()
    return (
      dataset.matches.find(
        (match) =>
          match.id === matchId &&
          match.isOfficial &&
          match.status === 'Completed',
      ) ?? null
    )
  },
}

export const playerService = {
  async getProfile(playerId: string) {
    const dataset = await getPublicDataset()
    const player = dataset.players.find((item) => item.id === playerId)
    const matches = getPublicMatches(dataset, { playerId })
    const lastMatch = matches[0]
    const lastMember = lastMatch?.members.find((member) => member.playerId === playerId)
    const displayName = player?.displayName ?? lastMember?.displayName
    if (displayName === undefined) return null

    const hub = dataset.hubs.find((item) => item.id === (player?.hubId ?? lastMatch?.hubId))
    const gameTypes = getHubGameTypes(hub)
    const records = new Map<string, {
      gameTypeId: string
      name: string
      currentMMR?: number
      matches: number
      wins: number
    }>()
    let wins = 0
    for (const match of matches) {
      const member = match.members.find((item) => item.playerId === playerId)
      if (!member) continue

      const gameTypeId = match.gameTypeId ?? legacyGameType.id
      const record = records.get(gameTypeId) ?? {
        gameTypeId,
        name: gameTypes.find((type) => type.id === gameTypeId)?.name ?? match.gameTypeName ?? 'Legacy',
        matches: 0,
        wins: 0,
      }
      record.matches++
      if (member.teamNumber === match.winningTeamNumber) {
        record.wins++
        wins++
      }
      if (record.currentMMR === undefined && Number.isFinite(member.mmrAfter)) {
        record.currentMMR = member.mmrAfter
      }
      records.set(gameTypeId, record)
    }
    const publishedRatings = player?.ratings ?? (player && Number.isFinite(player.currentMMR)
      ? [{ gameTypeId: legacyGameType.id, currentMMR: player.currentMMR }]
      : [])
    for (const rating of publishedRatings) {
      const record = records.get(rating.gameTypeId) ?? {
        gameTypeId: rating.gameTypeId,
        name: gameTypes.find((type) => type.id === rating.gameTypeId)?.name ?? 'Legacy',
        matches: 0,
        wins: 0,
      }
      records.set(rating.gameTypeId, { ...record, currentMMR: rating.currentMMR })
    }

    return {
      displayName,
      hubName: hub?.name,
      matches,
      gameTypeRecords: [...records.values()],
      wins,
    }
  },
}

export const sessionService = {
  async getSessions(hubId: string) {
    const dataset = await getPublicDataset()
    return (dataset.sessions ?? []).filter((session) => session.hubId === hubId)
  },
}
