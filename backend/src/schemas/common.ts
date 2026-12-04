import { z } from 'zod'

export const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, 'ID inválido')

export const hexColorSchema = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, 'Color hexadecimal inválido')

export const inviteCodeSchema = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9_-]{6,24}$/, 'Código de invitación inválido')

export const idParamsSchema = z.object({
  id: objectIdSchema,
})

export const inviteCodeParamsSchema = z.object({
  inviteCode: inviteCodeSchema,
})

export type IdParams = z.infer<typeof idParamsSchema>
export type InviteCodeParams = z.infer<typeof inviteCodeParamsSchema>
