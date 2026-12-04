import { Types } from 'mongoose'
import { Match, Team, type MatchDoc } from '../models/index.js'
import type { CreateMatchInput, UpdateMatchInput } from '../schemas/index.js'
import { AppError } from '../utils/AppError.js'
import { assertFound } from '../utils/assertFound.js'

export interface TeamDocLike {
  _id: { toString(): string }
  name: string
}

export interface MatchForScore {
  homeTeamId?: Types.ObjectId | TeamDocLike | null
  awayTeamId?: Types.ObjectId | TeamDocLike | null
  homeGoals?: number | null
  awayGoals?: number | null
  homePenalties?: number | null
  awayPenalties?: number | null
}

export function computeMatchWinner(match: MatchForScore): { teamId: string; name?: string } | null {
  const home = match.homeTeamId
  const away = match.awayTeamId
  if (home === null || home === undefined || away === null || away === undefined) return null
  const homeId = home.toString()
  const awayId = away.toString()

  const homeGoals = match.homeGoals ?? 0
  const awayGoals = match.awayGoals ?? 0
  let teamId: string | null = null
  if (homeGoals > awayGoals) {
    teamId = homeId
  } else if (awayGoals > homeGoals) {
    teamId = awayId
  } else {
    const homePen = match.homePenalties ?? -1
    const awayPen = match.awayPenalties ?? -1
    if (homePen > awayPen) teamId = homeId
    else if (awayPen > homePen) teamId = awayId
    else teamId = null
  }

  if (teamId === null) return null
  if (typeof home === 'object' && 'name' in home && home.toString() === teamId) {
    return { teamId, name: (home as TeamDocLike).name }
  }
  if (typeof away === 'object' && 'name' in away && away.toString() === teamId) {
    return { teamId, name: (away as TeamDocLike).name }
  }
  return { teamId }
}

export async function assertMatchTeams(
  tournamentId: string,
  group: string,
  homeTeamId: string,
  awayTeamId: string,
  fase = 'grupos'
): Promise<void> {
  const teams = await Team.find({ _id: { $in: [homeTeamId, awayTeamId] }, tournamentId })
  if (teams.length !== 2) {
    throw new AppError(400, 'Los equipos del partido deben pertenecer al torneo')
  }
  if (fase === 'grupos') {
    const misplaced = teams.find((team) => team.group !== group)
    if (misplaced) {
      throw new AppError(400, `El equipo ${misplaced.name} no pertenece al grupo ${group}`)
    }
  }
}

export async function createMatch(body: CreateMatchInput): Promise<MatchDoc> {
  if (
    body.homeTeamId === null ||
    body.homeTeamId === undefined ||
    body.awayTeamId === null ||
    body.awayTeamId === undefined
  ) {
    throw new AppError(400, 'Debe indicar los dos equipos del partido')
  }

  const fase = body.fase ?? 'grupos'
  await assertMatchTeams(body.tournamentId, body.group, body.homeTeamId, body.awayTeamId, fase)

  const finalized =
    body.homeGoals !== null &&
    body.homeGoals !== undefined &&
    body.awayGoals !== null &&
    body.awayGoals !== undefined

  return Match.create({
    tournamentId: body.tournamentId,
    group: body.group,
    matchday: body.matchday,
    fase,
    homeTeamId: body.homeTeamId,
    awayTeamId: body.awayTeamId,
    homeGoals: body.homeGoals ?? null,
    awayGoals: body.awayGoals ?? null,
    homePenalties: body.homePenalties ?? null,
    awayPenalties: body.awayPenalties ?? null,
    status: finalized ? 'finalizado' : 'programado',
    events: body.events ?? [],
    mvpPlayer: body.mvpPlayer ?? null,
    scheduledAt: body.scheduledAt ?? null,
    courtLabel: body.courtLabel ?? null,
    nextMatchId: body.nextMatchId ?? null,
  })
}

export async function updateMatchById(id: string, body: UpdateMatchInput): Promise<MatchDoc> {
  const match = assertFound(await Match.findById(id), 'Partido no encontrado')

  if (body.homeTeamId !== undefined || body.awayTeamId !== undefined) {
    await assertMatchTeams(
      body.tournamentId ?? match.tournamentId.toString(),
      body.group ?? match.group,
      body.homeTeamId ?? (match.homeTeamId?.toString() ?? ''),
      body.awayTeamId ?? (match.awayTeamId?.toString() ?? ''),
      body.fase ?? match.fase
    )
  }

  const next: UpdateMatchInput = { ...body }
  const scoreProvided = body.homeGoals !== undefined && body.awayGoals !== undefined
  const oldWinner = computeMatchWinner(match)

  if (scoreProvided) {
    next.homeGoals = body.homeGoals
    next.awayGoals = body.awayGoals
    if (body.homeGoals === null || body.awayGoals === null) {
      throw new AppError(400, 'Debe registrar ambos marcadores para el partido')
    }
  }

  if (next.homeGoals !== undefined && next.awayGoals !== undefined) {
    next.status = 'finalizado'
  }

  if (next.status === 'programado') {
    next.homeGoals = null
    next.awayGoals = null
    next.homePenalties = null
    next.awayPenalties = null
    next.events = []
  } else if (next.status === 'finalizado') {
    const isFinalizedByPenalties =
      (next.homePenalties !== undefined && next.awayPenalties !== undefined) ||
      (match.homePenalties !== null && match.awayPenalties !== null)
    if (
      match.fase !== 'grupos' &&
      (next.homeGoals ?? match.homeGoals) === (next.awayGoals ?? match.awayGoals) &&
      !isFinalizedByPenalties
    ) {
      throw new AppError(400, 'Debe indicar los penales de ambos equipos para definir al ganador')
    }
    if ((next.homeGoals ?? match.homeGoals) !== (next.awayGoals ?? match.awayGoals)) {
      next.homePenalties = null
      next.awayPenalties = null
    }
  }

  const updated = assertFound(
    await Match.findByIdAndUpdate(id, next, { new: true }),
    'Partido no encontrado'
  )

  if (updated.status === 'finalizado' && updated.fase !== 'grupos') {
    await advancePlayoffWinner(updated, oldWinner)
  }

  return updated
}

export async function advancePlayoffWinner(
  match: MatchDoc,
  previousWinner: { teamId: string } | null = null
): Promise<void> {
  if (match.nextMatchId === null) return
  const winner = computeMatchWinner(match)
  if (winner === null) return

  const next = await Match.findById(match.nextMatchId)
  if (next === null) return

  const winnerId = new Types.ObjectId(winner.teamId)
  const homeId = next.homeTeamId?.toString()
  const awayId = next.awayTeamId?.toString()

  if (previousWinner !== null && (previousWinner.teamId === homeId || previousWinner.teamId === awayId)) {
    if (previousWinner.teamId === homeId) next.homeTeamId = winnerId
    else next.awayTeamId = winnerId
  } else if (homeId === undefined) {
    next.homeTeamId = winnerId
  } else if (awayId === undefined) {
    next.awayTeamId = winnerId
  } else {
    next.awayTeamId = winnerId
  }
  await next.save()
}

export async function deleteMatchById(id: string): Promise<MatchDoc> {
  const match = assertFound(await Match.findById(id), 'Partido no encontrado')
  await match.deleteOne()
  return match
}
