import type { Types } from 'mongoose'
import { AppError } from '../utils/AppError.js'

export interface TournamentPermissionTarget {
  ownerId: Types.ObjectId | { toString(): string }
  coAdminIds?: Array<Types.ObjectId | { toString(): string }>
}

export function isTournamentOwner(
  tournament: TournamentPermissionTarget,
  userId?: string | null
): boolean {
  if (!userId) return false
  return tournament.ownerId.toString() === userId
}

export function isTournamentOrganizer(
  tournament: TournamentPermissionTarget,
  userId?: string | null
): boolean {
  if (!userId) return false
  if (isTournamentOwner(tournament, userId)) return true
  return (tournament.coAdminIds ?? []).some((adminId) => adminId.toString() === userId)
}

export function assertTournamentOwner(
  tournament: TournamentPermissionTarget,
  userId?: string | null
): void {
  if (!isTournamentOwner(tournament, userId)) {
    throw new AppError(403, 'Solo el creador del torneo puede realizar esta acción')
  }
}

export function assertTournamentOrganizer(
  tournament: TournamentPermissionTarget,
  userId?: string | null
): void {
  if (!isTournamentOrganizer(tournament, userId)) {
    throw new AppError(403, 'Solo los organizadores del torneo pueden realizar esta acción')
  }
}
