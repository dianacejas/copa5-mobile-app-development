import { z } from 'zod'
import { TOURNAMENT_FORMATS, TOURNAMENT_STATUSES } from '../models/Tournament.js'
import { objectIdSchema } from './common.js'

export const tournamentStatusSchema = z.enum(TOURNAMENT_STATUSES)
export const tournamentFormatSchema = z.enum(TOURNAMENT_FORMATS)

export const createTournamentSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'El nombre del torneo debe tener al menos 2 caracteres')
    .max(80, 'El nombre del torneo no puede superar los 80 caracteres'),
  format: tournamentFormatSchema.default('grupos_playoffs'),
  venueName: z
    .string()
    .trim()
    .max(120, 'El nombre de la sede no puede superar los 120 caracteres')
    .nullable()
    .optional(),
  status: tournamentStatusSchema.default('inscripcion'),
})

export const updateTournamentSchema = createTournamentSchema.partial()

export const addCoAdminSchema = z.object({
  email: z.string().trim().toLowerCase().email('El email del co-administrador es inválido'),
})

export const coAdminParamsSchema = z.object({
  id: objectIdSchema,
  userId: objectIdSchema,
})

export const generatePlayoffsSchema = z.object({
  teamsPerGroup: z.number().int().min(1).max(8).optional(),
})

export const listTournamentsQuerySchema = z.object({
  status: tournamentStatusSchema.optional(),
  scope: z.enum(['mine', 'owned', 'coadmin']).optional(),
})

export const playerStatsParamsSchema = z.object({
  tournamentId: objectIdSchema,
  playerId: z.string().trim().min(1, 'ID o nombre de jugador requerido'),
})

export type TournamentStatus = z.infer<typeof tournamentStatusSchema>
export type TournamentFormat = z.infer<typeof tournamentFormatSchema>
export type CreateTournamentInput = z.infer<typeof createTournamentSchema>
export type UpdateTournamentInput = z.infer<typeof updateTournamentSchema>
export type AddCoAdminInput = z.infer<typeof addCoAdminSchema>
export type CoAdminParams = z.infer<typeof coAdminParamsSchema>
export type GeneratePlayoffsInput = z.infer<typeof generatePlayoffsSchema>
export type ListTournamentsQuery = z.infer<typeof listTournamentsQuerySchema>
export type PlayerStatsParams = z.infer<typeof playerStatsParamsSchema>
