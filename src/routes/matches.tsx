import { createFileRoute } from '@tanstack/react-router'
import { MatchesPage } from '../modules/matches/MatchesPage'

export const Route = createFileRoute('/matches')({ component: MatchesPage })
