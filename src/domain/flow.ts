import type { OrderItem } from './order'

// Порядок важен. Оплата сюда не входит, она хранится отдельно
export const STAGES = ['accepted', 'matching', 'approval', 'assembly', 'shipping'] as const

export type Stage = (typeof STAGES)[number]
export type StageStatus = 'done' | 'current' | 'ahead'
export type Payment = 'noInvoice' | 'tooEarly' | 'due' | 'paid'
export type Action = 'approve' | 'keepSearching'
export type MissingReason = 'queued' | 'searching' | 'notFound' | 'excluded'
export type StateId = 'received' | 'matching' | 'review' | 'agreed' | 'packing' | 'shipped'

interface StateRule {
  // null, когда все этапы пройдены
  stage: Stage | null
  payment: Payment
  needsBuyer: boolean
  actions: Action[]
  // Почему у товара нет предложения
  missing: MissingReason
}

export const STATES: Record<StateId, StateRule> = {
  received: {
    stage: 'accepted',
    payment: 'noInvoice',
    needsBuyer: false,
    actions: [],
    missing: 'queued',
  },
  matching: {
    stage: 'matching',
    payment: 'tooEarly',
    needsBuyer: false,
    actions: ['approve'],
    missing: 'searching',
  },
  review: {
    stage: 'approval',
    payment: 'tooEarly',
    needsBuyer: true,
    actions: ['approve', 'keepSearching'],
    missing: 'notFound',
  },
  agreed: {
    stage: 'assembly',
    payment: 'due',
    needsBuyer: true,
    actions: [],
    missing: 'excluded',
  },
  packing: {
    stage: 'assembly',
    payment: 'paid',
    needsBuyer: false,
    actions: [],
    missing: 'excluded',
  },
  shipped: {
    stage: null,
    payment: 'paid',
    needsBuyer: false,
    actions: [],
    missing: 'excluded',
  },
}

export const STATE_IDS = Object.keys(STATES) as StateId[]

const NEXT_STATE: Record<Action, StateId> = {
  approve: 'agreed',
  keepSearching: 'matching',
}

export function isStateId(value: unknown): value is StateId {
  return STATE_IDS.some((id) => id === value)
}

export function applyAction(state: StateId, action: Action): StateId {
  return STATES[state].actions.includes(action) ? NEXT_STATE[action] : state
}

export function stageStatus(state: StateId, stage: Stage): StageStatus {
  const { stage: current } = STATES[state]
  if (current === null) return 'done'
  if (stage === current) return 'current'
  return STAGES.indexOf(stage) < STAGES.indexOf(current) ? 'done' : 'ahead'
}

// В учебных данных предложения есть сразу, а на первом этапе их быть не должно
export function itemsAt(state: StateId, items: OrderItem[]): OrderItem[] {
  return state === 'received' ? items.map((item) => ({ ...item, offer: null })) : items
}
