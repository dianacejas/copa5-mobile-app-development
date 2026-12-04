import { Schema, model, Types, type InferSchemaType } from 'mongoose'
import { generateInviteCode } from '../utils/inviteCode.js'

export const TOURNAMENT_STATUSES = ['inscripcion', 'en_curso', 'finalizado'] as const
export const TOURNAMENT_FORMATS = ['liga', 'grupos_playoffs', 'eliminacion_directa'] as const

const tournamentSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    coAdminIds: {
      type: [{ type: Schema.Types.ObjectId, ref: 'User' }],
      default: [],
    },
    inviteCode: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      index: true,
      default: () => generateInviteCode(),
    },
    format: {
      type: String,
      enum: TOURNAMENT_FORMATS,
      default: 'grupos_playoffs',
    },
    venueName: {
      type: String,
      trim: true,
      default: null,
    },
    status: {
      type: String,
      enum: TOURNAMENT_STATUSES,
      default: 'inscripcion',
    },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      transform(_doc, ret: Record<string, unknown>) {
        ret.id = ret._id
        delete ret._id
        delete ret.__v
      },
    },
  }
)

tournamentSchema.index({ coAdminIds: 1 })

export type TournamentDoc = InferSchemaType<typeof tournamentSchema> & { _id: Types.ObjectId }

export const Tournament = model('Tournament', tournamentSchema)
