import { createFileRoute } from '@tanstack/react-router'
import { LeaderboardPage } from '../modules/leaderboard/LeaderboardPage'

export const Route = createFileRoute('/')({ component: LeaderboardPage })
