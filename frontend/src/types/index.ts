import type {
  MatchEventType,
  MatchFase,
  MatchStatus,
  RegistrationStatus,
  TeamPlayer,
  TournamentFormat,
  TournamentStatus,
} from '../schemas'

export type {
  CreateRegistrationFormInput,
  CreateTeamFormInput,
  CreateTournamentFormInput,
  LoginFormInput,
  MatchEventType,
  MatchFase,
  MatchStatus,
  RegisterFormInput,
  RegistrationStatus,
  TeamPlayer,
  TournamentFormat,
  TournamentStatus,
} from '../schemas'

export interface UserSummary {
  id: string
  name: string
  email: string
}

export interface AuthUser extends UserSummary {
  createdAt: string
  updatedAt: string
}

export interface AuthResponse {
  token: string
  user: AuthUser
}

export interface Tournament {
  id: string
  name: string
  ownerId: string | UserSummary
  coAdminIds: Array<string | UserSummary>
  inviteCode: string
  format: TournamentFormat
  venueName: string | null
  status: TournamentStatus
  createdAt: string
  updatedAt: string
  teamsCount?: number
  matchesCount?: number
}

export interface Team {
  id: string
  name: string
  color: string
  tournamentId: string
  group: string
  players: TeamPlayer[]
  createdAt: string
  updatedAt: string
}

export interface TeamRef {
  id: string
  name: string
  color?: string
  players?: TeamPlayer[]
}

export interface MatchEvent {
  type: MatchEventType
  playerName: string
  teamId: string
  minute: number | null
}

export interface Match {
  id: string
  tournamentId: string
  group: string
  matchday: number
  fase: MatchFase
  homeTeamId: string | TeamRef | null
  awayTeamId: string | TeamRef | null
  homeGoals: number | null
  awayGoals: number | null
  homePenalties: number | null
  awayPenalties: number | null
  status: MatchStatus
  events: MatchEvent[]
  mvpPlayer?: string | null
  scheduledAt: string | null
  courtLabel: string | null
  nextMatchId: string | null
  createdAt: string
  updatedAt: string
}

export interface StandingRow {
  position: number
  teamId: string
  teamName: string
  teamColor: string
  played: number
  won: number
  drawn: number
  lost: number
  goalsFor: number
  goalsAgainst: number
  goalDifference: number
  points: number
}

export interface GroupStandings {
  group: string
  rows: StandingRow[]
}

export interface Matchday {
  matchday: number
  matches: Match[]
}

export interface PlayoffRound {
  fase: MatchFase
  label: string
  matches: Match[]
}

export interface PlayoffBracket {
  rounds: PlayoffRound[]
  champion: { teamId: string; teamName: string } | null
}

export interface ScorerRow {
  position: number
  playerName: string
  teamId: string
  teamName: string
  goals: number
}

export interface SanctionRow {
  playerName: string
  teamId: string
  teamName: string
  yellowCards: number
  redCards: number
  suspended: boolean
  reason: string
}

export interface TournamentStats {
  scorers: ScorerRow[]
  sanctions: SanctionRow[]
}

export interface TopScorerRow {
  rank: number
  playerName: string
  teamId: string
  teamName: string
  goalsCount: number
}

export interface PlayerStats {
  playerName: string
  teamId: string
  teamName: string
  matchesPlayed: number
  goalsCount: number
  yellowCards: number
  redCards: number
  rank: number | null
}

export interface RegistrationPlayer {
  name: string
  number: number | null
}

export interface TournamentRegistration {
  id: string
  tournamentId: string
  teamName: string
  color: string
  captainName: string
  captainPhone: string
  players: RegistrationPlayer[]
  status: RegistrationStatus
  assignedGroup: string | null
  teamId: string | null
  createdAt: string
  updatedAt: string
}
