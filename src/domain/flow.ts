import type { Order, SourceItem } from './order'

/** Этапы обработки. Оплаты здесь нет намеренно: она идёт своей дорожкой (Payment). */
export const STAGES = ['Заявка принята', 'Подбор товаров', 'Согласование', 'Сборка', 'Отгрузка'] as const

export type StateId = 'received' | 'matching' | 'review' | 'agreed' | 'packing' | 'shipped'
export type Payment = 'none' | 'early' | 'due' | 'paid'
export type ActionId = 'agree' | 'keepLooking'

export interface FlowState {
  id: StateId
  /** Подпись в переключателе демо */
  demo: string
  /** Индекс текущего этапа в STAGES */
  stage: number
  /** Все этапы пройдены, текущего нет */
  finished?: boolean
  payment: Payment
  title: string
  now: string
  next: string
  /** Нужно ли что-то от покупателя. Пишем всегда, даже когда не нужно. */
  need: { required: boolean; text: string }
  actions: { id: ActionId; label: string }[]
}

export const FLOW: FlowState[] = [
  {
    id: 'received',
    demo: 'Принята',
    stage: 0,
    payment: 'none',
    title: 'Заявка принята',
    now: 'Мы получили ваш список из 10 позиций и передали его менеджеру.',
    next: 'Подберём товары у поставщиков, цены появятся здесь.',
    need: { required: false, text: 'От вас пока ничего не нужно' },
    actions: [],
  },
  {
    id: 'matching',
    demo: 'Идёт подбор',
    stage: 1,
    payment: 'early',
    title: 'Подобрали 9 из 10 позиций',
    now: 'Ищем последнюю позицию: тройник DN160/110 45°.',
    next: 'Когда поиск закончится, попросим вас проверить предложение.',
    need: { required: false, text: 'Можно подождать или оформить заказ без этой позиции' },
    actions: [{ id: 'agree', label: 'Оформить без тройника' }],
  },
  {
    id: 'review',
    demo: 'Нужен ответ',
    stage: 2,
    payment: 'early',
    title: 'Проверьте предложение',
    now: 'Подобрали 9 позиций. Тройник DN160/110 45° у поставщиков не нашли.',
    next: 'После вашего согласия счёт можно будет оплатить.',
    need: { required: true, text: 'Нужно ваше решение: согласны на 9 позиций?' },
    actions: [
      { id: 'agree', label: 'Согласовать 9 позиций' },
      { id: 'keepLooking', label: 'Поискать тройник ещё' },
    ],
  },
  {
    id: 'agreed',
    demo: 'Ждём оплату',
    stage: 3,
    payment: 'due',
    title: 'Заказ согласован, ждём оплату',
    now: 'Состав и цены зафиксированы: 9 позиций на 131 786 ₽.',
    next: 'Начнём сборку, как только увидим оплату.',
    need: { required: true, text: 'Нужно оплатить счёт' },
    actions: [],
  },
  {
    id: 'packing',
    demo: 'Собираем',
    stage: 3,
    payment: 'paid',
    title: 'Оплата получена, собираем заказ',
    now: 'Товары заказаны у поставщиков.',
    next: 'Первые позиции отгрузим через 2–3 рабочих дня после оплаты, трубы DN160 и клапаны через 5–7.',
    need: { required: false, text: 'От вас ничего не нужно' },
    actions: [],
  },
  {
    id: 'shipped',
    demo: 'Отгружена',
    stage: 4,
    finished: true,
    payment: 'paid',
    title: 'Заказ отгружен',
    now: 'Все 9 позиций переданы в доставку.',
    next: 'При получении сверьте количество со списком ниже.',
    need: { required: false, text: 'От вас ничего не нужно' },
    actions: [],
  },
]

/** Данные задания описывают именно этот момент: 9 из 10 подобрано, оплаты нет. */
export const DEFAULT_STATE: StateId = 'matching'

export const isStateId = (v: unknown): v is StateId => FLOW.some((s) => s.id === v)
export const getState = (id: StateId): FlowState => FLOW.find((s) => s.id === id)!

export function applyAction(action: ActionId): StateId {
  return action === 'agree' ? 'agreed' : 'matching'
}

export type LineStatus = 'queued' | 'searching' | 'offered' | 'notFound' | 'excluded'

export interface Line extends Pick<SourceItem, 'id' | 'clientName' | 'quantity' | 'unit'> {
  status: LineStatus
  offer: { name: string; sku: string | null; price: number; total: number; eta: string | null } | null
}

function missingStatus(state: StateId): LineStatus {
  if (state === 'received') return 'queued'
  if (state === 'matching') return 'searching'
  return state === 'review' ? 'notFound' : 'excluded'
}

/** Как строки заявки выглядят для покупателя в данном состоянии. */
export function linesFor(order: Order, state: StateId): Line[] {
  return order.items.map((item) => {
    const { id, clientName, quantity, unit } = item
    const ready =
      state !== 'received' &&
      item.supplierName !== null &&
      item.unitPriceKopecks !== null &&
      item.lineTotalKopecks !== null
    return {
      id,
      clientName,
      quantity,
      unit,
      status: ready ? 'offered' : missingStatus(state),
      offer: ready
        ? {
            name: item.supplierName!,
            sku: item.supplierSku,
            price: item.unitPriceKopecks!,
            total: item.lineTotalKopecks!,
            eta: item.shippingEta,
          }
        : null,
    }
  })
}

export const totalOf = (lines: Line[]): number => lines.reduce((sum, l) => sum + (l.offer?.total ?? 0), 0)
export const pricedCount = (lines: Line[]): number => lines.filter((l) => l.offer).length
