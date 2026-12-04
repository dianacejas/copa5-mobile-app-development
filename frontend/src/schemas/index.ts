import { z } from 'zod'

export const tournamentStatusSchema = z.enum(['inscripcion', 'en_curso', 'finalizado'])
export const tournamentFormatSchema = z.enum([
  'liga',
  'grupos_playoffs',
  'eliminacion_directa',
])
export const matchStatusSchema = z.enum(['programado', 'finalizado'])
export const matchFaseSchema = z.enum(['grupos', 'octavos', 'cuartos', 'semifinal', 'final'])
export const matchEventTypeSchema = z.enum(['goal', 'yellow_card', 'red_card'])
export const registrationStatusSchema = z.enum([
  'pendiente_aprobacion',
  'aprobada',
  'rechazada',
])

export const loginFormSchema = z.object({
  email: z.string().trim().toLowerCase().email('Ingresá un email válido'),
  password: z.string().min(1, 'Ingresá tu contraseña'),
})

export const registerFormSchema = z.object({
  name: z.string().trim().min(2, 'El nombre debe tener al menos 2 caracteres').max(80),
  email: z.string().trim().toLowerCase().email('Ingresá un email válido'),
  password: z.string().min(6, 'Mínimo 6 caracteres').max(128),
})

export const createTournamentFormSchema = z.object({
  name: z.string().trim().min(2, 'El nombre del torneo es requerido').max(80),
  format: tournamentFormatSchema.default('grupos_playoffs'),
  venueName: z.string().trim().max(120).nullable().optional(),
})

export const playerFormSchema = z.object({
  name: z.string().trim().min(1, 'El nombre del jugador es requerido').max(60),
  number: z.number().int().min(0).max(99),
})

export const createTeamFormSchema = z.object({
  name: z.string().trim().min(1, 'El nombre del equipo es requerido').max(60),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, 'Color inválido')
    .default('#c5d86d'),
  group: z.string().trim().min(1, 'El grupo es requerido').default('Grupo A'),
  players: z.array(playerFormSchema).default([]),
})

export const createRegistrationFormSchema = z.object({
  teamName: z.string().trim().min(2, 'El nombre del equipo es requerido').max(60),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, 'Color inválido')
    .default('#c5d86d'),
  captainName: z.string().trim().min(2, 'El nombre del capitán es requerido').max(60),
  captainPhone: z.string().trim().min(6, 'El teléfono del capitán es requerido').max(30),
  players: z
    .array(z.string().trim().min(1, 'El nombre del jugador es requerido').max(60))
    .min(5, 'Cargá al menos 5 jugadores')
    .max(12, 'Máximo 12 jugadores'),
})

export type TournamentStatus = z.infer<typeof tournamentStatusSchema>
export type TournamentFormat = z.infer<typeof tournamentFormatSchema>
export type MatchStatus = z.infer<typeof matchStatusSchema>
export type MatchFase = z.infer<typeof matchFaseSchema>
export type MatchEventType = z.infer<typeof matchEventTypeSchema>
export type RegistrationStatus = z.infer<typeof registrationStatusSchema>

export type LoginFormInput = z.infer<typeof loginFormSchema>
export type RegisterFormInput = z.infer<typeof registerFormSchema>
export type CreateTournamentFormInput = z.infer<typeof createTournamentFormSchema>
export type TeamPlayer = z.infer<typeof playerFormSchema>
export type CreateTeamFormInput = z.infer<typeof createTeamFormSchema>
export type CreateRegistrationFormInput = z.infer<typeof createRegistrationFormSchema>
