import type { ClockState } from './combat/Clock'
import { initialEncounter, type Encounter, type Participant } from './combat/model'

const key = 'dndcompanion:session:v1'
type Session = { encounter: Encounter; clock: ClockState }

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function nonNegativeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

function participant(value: unknown): value is Participant {
  return record(value) && nonNegativeInteger(value.id) && value.id > 0
    && typeof value.name === 'string' && Boolean(value.name.trim())
    && (value.group === 'players' || value.group === 'npcs')
    && Number.isFinite(value.initiative) && typeof value.dead === 'boolean'
    && (value.hp === null || Number.isFinite(value.hp))
    && (value.ca === null || Number.isFinite(value.ca))
}

function validEncounter(value: unknown): value is Encounter {
  if (!record(value) || !Array.isArray(value.participants) || !value.participants.every(participant)
    || !Array.isArray(value.order) || !nonNegativeInteger(value.turn)
    || !nonNegativeInteger(value.round) || !nonNegativeInteger(value.nextId)) return false

  const ids = new Set(value.participants.map(p => p.id))
  const nextId = value.nextId
  return nextId > 0 && value.participants.every(p => p.id < nextId)
    && ids.size === value.participants.length && value.order.every(id => ids.has(id))
    && new Set(value.order).size === value.order.length && value.turn < Math.max(1, value.order.length)
}

export function loadSession(): Session {
  try {
    const raw = localStorage.getItem(key)
    const data: unknown = raw && JSON.parse(raw)
    if (record(data) && validEncounter(data.encounter) && record(data.clock)) {
      const { elapsed, start } = data.clock
      if (nonNegativeInteger(elapsed) && (start === null || nonNegativeInteger(start))) {
        return { encounter: data.encounter, clock: { elapsed, start } }
      }
    }
  } catch {
    // Conteúdo inválido ou armazenamento bloqueado: a mesa ainda funciona em memória.
  }
  return { encounter: initialEncounter, clock: { elapsed: 0, start: null } }
}

export function saveSession(session: Session): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(session))
    return true
  } catch {
    return false
  }
}
