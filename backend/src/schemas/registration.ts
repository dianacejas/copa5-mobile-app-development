import { z } from 'zod'
import { REGISTRATION_STATUSES } from '../models/TournamentRegistration.js'
import { hexColorSchema, objectIdSchema } from './common.js'

export const registrationStatusSchema = z.enum(REGISTRATION_STATUSES)

export const createRegistrationSchema = z.object({
  teamName: z.string().trim().min(2, 'El nombre del equipo es requerido').max(60),
  color: hexColorSchema.default('#c5d86d'),
  captainName: z.string().trim().min(2, 'El nombre del capitán es requerido').max(60),
  captainPhone: z.string().trim().min(6, 'El teléfono del capitán es requerido').max(30),
  players: z
    .array(z.string().trim().min(1, 'El nombre del jugador es requerido').max(60))
    .min(5, 'Cargá al menos 5 jugadores')
    .max(12, 'Máximo 12 jugadores'),
})

export const listRegistrationsQuerySchema = z.object({
  status: registrationStatusSchema.optional(),
})

export const approveRegistrationSchema = z.object({
  group: z.string().trim().min(1, 'El grupo es requerido').default('Grupo A'),
})

export const registrationParamsSchema = z.object({
  id: objectIdSchema,
  registrationId: objectIdSchema,
})

export type CreateRegistrationInput = z.infer<typeof createRegistrationSchema>
export type ListRegistrationsQuery = z.infer<typeof listRegistrationsQuerySchema>
export type ApproveRegistrationInput = z.infer<typeof approveRegistrationSchema>
export type RegistrationParams = z.infer<typeof registrationParamsSchema>
