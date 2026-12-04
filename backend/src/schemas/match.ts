import { z, type RefinementCtx } from 'zod'
import { MATCH_EVENT_TYPES, MATCH_FASES, MATCH_STATUSES } from '../models/Match.js'
import { objectIdSchema } from './common.js'

export const matchStatusSchema = z.enum(MATCH_STATUSES)
export const matchFaseSchema = z.enum(MATCH_FASES)
export const matchEventTypeSchema = z.enum(MATCH_EVENT_TYPES)

export const matchEventSchema = z.object({
  type: matchEventTypeSchema,
  playerName: z.string().trim().min(1, 'El nombre del jugador es requerido'),
  teamId: objectIdSchema,
  minute: z.number().int().min(0).max(200).nullable().optional(),
})

const eventsField = {
  events: z.array(matchEventSchema).default([]),
}

const matchFields = {
  tournamentId: objectIdSchema,
  group: z.string().trim().min(1, 'El grupo es requerido'),
  matchday: z.number().int().min(1, 'La jornada debe ser mayor o igual a 1'),
  fase: matchFaseSchema.default('grupos'),
  homeTeamId: objectIdSchema.nullable(),
  awayTeamId: objectIdSchema.nullable(),
  homeGoals: z.number().int().min(0).nullable().optional(),
  awayGoals: z.number().int().min(0).nullable().optional(),
  homePenalties: z.number().int().min(0).nullable().optional(),
  awayPenalties: z.number().int().min(0).nullable().optional(),
  status: matchStatusSchema.default('programado'),
  mvpPlayer: z.string().trim().max(60).nullable().optional(),
  scheduledAt: z.coerce.date().nullable().optional(),
  courtLabel: z.string().trim().max(80).nullable().optional(),
  nextMatchId: objectIdSchema.nullable().optional(),
}

function validateDistinctTeams(
  m: { homeTeamId?: string | null; awayTeamId?: string | null },
  ctx: RefinementCtx
): void {
  if (
    m.homeTeamId !== undefined &&
    m.homeTeamId !== null &&
    m.awayTeamId !== undefined &&
    m.awayTeamId !== null &&
    m.homeTeamId === m.awayTeamId
  ) {
    ctx.addIssue({
      code: 'custom',
      message: 'El equipo local y visitante deben ser distintos',
      path: ['awayTeamId'],
    })
  }
}

export const createMatchSchema = z
  .object({ ...matchFields, ...eventsField })
  .superRefine(validateDistinctTeams)

export const updateMatchSchema = z
  .object({ ...matchFields, ...eventsField })
  .partial()
  .superRefine(validateDistinctTeams)

export const updateMatchScoreSchema = z
  .object({
    homeGoals: z.number().int().min(0),
    awayGoals: z.number().int().min(0),
    homePenalties: z.number().int().min(0).optional(),
    awayPenalties: z.number().int().min(0).optional(),
    mvpPlayer: z.string().trim().max(60).nullable().optional(),
    ...eventsField,
  })
  .superRefine((score, ctx) => {
    const goalEvents = score.events.filter((event) => event.type === 'goal')
    const attributedGoals = goalEvents.length
    const scoreGoals = score.homeGoals + score.awayGoals
    if (attributedGoals !== scoreGoals) {
      ctx.addIssue({
        code: 'custom',
        message: `Debe cargar un goleador por cada gol del marcador (${attributedGoals}/${scoreGoals})`,
        path: ['events'],
      })
    }
  })

export const listMatchesQuerySchema = z.object({
  tournamentId: objectIdSchema.optional(),
  group: z.string().trim().min(1).optional(),
  matchday: z.coerce.number().int().min(1).optional(),
  fase: matchFaseSchema.optional(),
})

export type MatchEventInput = z.infer<typeof matchEventSchema>
export type CreateMatchInput = z.infer<typeof createMatchSchema>
export type UpdateMatchInput = z.infer<typeof updateMatchSchema>
export type UpdateMatchScoreInput = z.infer<typeof updateMatchScoreSchema>
export type ListMatchesQuery = z.infer<typeof listMatchesQuerySchema>
