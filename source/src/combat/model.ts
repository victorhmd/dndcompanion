export type Group = 'players' | 'npcs'
export type Participant = {
  id: number
  group: Group
  name: string
  initiative: number
  hp: number | null
  ca: number | null
  dead: boolean
}
type NewParticipant = Omit<Participant, 'id' | 'dead'>
type Changes = Partial<Pick<Participant, 'name' | 'initiative' | 'hp' | 'ca'>>
type Action =
  | { type: 'add'; participant: NewParticipant }
  | { type: 'edit'; id: number; changes: Changes }
  | { type: 'remove'; id: number }
  | { type: 'delay'; after: number }
  | { type: 'start' | 'advance' | 'sort' | 'death' | 'clearNpcs' | 'newCombat' | 'end' }
export type Dispatch = (action: Action) => void
export type Encounter = {
  participants: Participant[]
  order: number[]
  round: number
  turn: number
  nextId: number
}
export const initialEncounter: Encounter = {
  participants: [], order: [], round: 0, turn: 0, nextId: 1,
}

function initiativeOrder(participants: Participant[]) {
  return [...participants].sort((a, b) => b.initiative - a.initiative).map(p => p.id)
}

export function encounterReducer(state: Encounter, action: Action): Encounter {
  const { participants, order, turn, round } = state
  switch (action.type) {
    case 'add': {
      const entry = { ...action.participant, id: state.nextId, dead: false }
      const roster = [...participants, entry]
      let updatedOrder = order
      if (!round) updatedOrder = initiativeOrder(roster)
      else if (order.length) updatedOrder = [...order, entry.id]
      return { ...state, participants: roster, order: updatedOrder, nextId: entry.id + 1 }
    }
    case 'edit':
      return { ...state, participants: participants.map(p => p.id === action.id ? { ...p, ...action.changes } : p) }
    case 'sort':
      return round ? state : { ...state, order: initiativeOrder(participants) }
    case 'newCombat': {
      const players = participants.filter(p => p.group === 'players')
      return encounterReducer({ ...initialEncounter, participants: players, nextId: state.nextId }, { type: 'start' })
    }
    case 'start':
      if (!participants.length) return state
      return { ...state, participants: participants.map(p => ({ ...p, dead: false })), order: initiativeOrder(participants), turn: 0, round: 1 }
    case 'end':
      return round ? { ...state, order: [], turn: 0 } : state
    case 'advance': {
      if (!round || !order.length) return state
      const next = (turn + 1) % order.length
      return { ...state, turn: next, round: next === 0 ? round + 1 : round }
    }
    case 'delay': {
      const destination = order.indexOf(action.after)
      if (!round || destination <= turn) return state
      const reordered = [...order]
      const [current] = reordered.splice(turn, 1)
      reordered.splice(destination, 0, current)
      return { ...state, order: reordered }
    }
    case 'clearNpcs': {
      const players = participants.filter(p => p.group === 'players')
      const playerIds = new Set(players.map(p => p.id))
      const remaining = order.filter(id => playerIds.has(id))
      const nextPlayer = order.slice(turn).find(id => playerIds.has(id))
      const wrapped = nextPlayer === undefined && remaining.length > 0 && round > 0
      return {
        ...state, participants: players, order: remaining,
        turn: nextPlayer === undefined ? 0 : remaining.indexOf(nextPlayer),
        round: wrapped ? round + 1 : round,
      }
    }
    case 'death':
    case 'remove': {
      const id = action.type === 'remove' ? action.id : order[turn]
      const roster = action.type === 'death'
        ? participants.map(p => p.id === id ? { ...p, dead: true } : p)
        : participants.filter(p => p.id !== id)
      const position = order.indexOf(id)
      if (position < 0) return { ...state, participants: roster }
      const remaining = order.filter(item => item !== id)
      const wrap = remaining.length > 0 && turn === position && turn === remaining.length
      const next = wrap || !remaining.length ? 0 : turn - Number(position < turn)
      return { ...state, participants: roster, order: remaining, turn: next, round: wrap ? round + 1 : round }
    }
  }
}

export function formatTime(seconds: number) {
  return [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':')
}
