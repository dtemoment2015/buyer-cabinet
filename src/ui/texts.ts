import type { Action, MissingReason, Payment, Stage, StateId } from '../domain/flow'
import type { OrderSummary } from '../domain/order'
import { formatMoney, formatPositions } from './format'

export const STATE_NAMES: Record<StateId, string> = {
  received: 'Принята',
  matching: 'Идёт подбор',
  review: 'Нужен ответ',
  agreed: 'Ждём оплату',
  packing: 'Собираем',
  shipped: 'Отгружена',
}

export const STAGE_NAMES: Record<Stage, string> = {
  accepted: 'Заявка принята',
  matching: 'Подбор товаров',
  approval: 'Согласование',
  assembly: 'Сборка',
  shipping: 'Отгрузка',
}

export const PAYMENT_TEXTS: Record<Payment, { status: string; hint: string }> = {
  noInvoice: { status: 'Счёта пока нет', hint: 'Счёт появится, когда подберём товары.' },
  tooEarly: {
    status: 'Не оплачен',
    hint: 'Платить пока рано: состав заказа ещё не согласован.',
  },
  due: { status: 'Ждёт оплаты', hint: 'Счёт окончательный, можно платить.' },
  paid: { status: 'Оплачен', hint: 'Оплата получена полностью.' },
}

export const MISSING_TEXTS: Record<MissingReason, { title: string; hint: string }> = {
  queued: { title: 'Ждёт подбора', hint: 'Цена появится после подбора' },
  searching: { title: 'Ещё подбираем', hint: 'Цены пока нет, в итог не входит' },
  notFound: { title: 'Не нашли у поставщиков', hint: 'В предложение и счёт не входит' },
  excluded: { title: 'Не вошло в заказ', hint: 'Вы согласовали заказ без этой позиции' },
}

export interface StatusText {
  title: string
  now: string
  next: string
  need: string
}

const NOTHING_NEEDED = 'От вас ничего не нужно'

const STATUS_TEXTS: Record<StateId, (order: OrderSummary) => StatusText> = {
  received: ({ itemCount }) => ({
    title: 'Заявка принята',
    now: `Получили ваш список, в нём ${formatPositions(itemCount)}.`,
    next: 'Подберём товары у поставщиков, цены появятся здесь.',
    need: NOTHING_NEEDED,
  }),
  matching: ({ itemCount, offeredCount, missingNames }) => ({
    title: `Подобрали ${offeredCount} из ${itemCount} позиций`,
    now: `Ещё ищем: ${missingNames.join(', ')}.`,
    next: 'Когда поиск закончится, попросим вас проверить предложение.',
    need: 'Можно подождать или оформить заказ без этой позиции',
  }),
  review: ({ offeredCount, missingNames }) => ({
    title: 'Проверьте предложение',
    now: `Подобрали ${formatPositions(offeredCount)}. Не нашли: ${missingNames.join(', ')}.`,
    next: 'После вашего согласия счёт можно будет оплатить.',
    need: `Нужно ваше решение: согласны на ${formatPositions(offeredCount)}?`,
  }),
  agreed: ({ offeredCount, total }) => ({
    title: 'Заказ согласован, ждём оплату',
    now: `Состав и цены зафиксированы: ${formatPositions(offeredCount)} на ${formatMoney(total)}.`,
    next: 'Начнём сборку, как только увидим оплату.',
    need: 'Нужно оплатить счёт',
  }),
  packing: () => ({
    title: 'Оплата получена, собираем заказ',
    now: 'Товары заказаны у поставщиков.',
    next: 'Срок отгрузки указан у каждого товара.',
    need: NOTHING_NEEDED,
  }),
  shipped: ({ offeredCount }) => ({
    title: 'Заказ отгружен',
    now: `Передали в доставку ${formatPositions(offeredCount)}.`,
    next: 'При получении сверьте количество со списком ниже.',
    need: NOTHING_NEEDED,
  }),
}

export function statusText(state: StateId, order: OrderSummary): StatusText {
  return STATUS_TEXTS[state](order)
}

export function actionText(action: Action, state: StateId, order: OrderSummary): string {
  if (action === 'keepSearching') return 'Поискать ещё'
  return state === 'matching'
    ? 'Оформить без этой позиции'
    : `Согласовать ${formatPositions(order.offeredCount)}`
}

export function totalHint(state: StateId, { missingNames }: OrderSummary): string {
  const names = missingNames.join(', ')
  if (state === 'matching') {
    return `Итог может вырасти. Ещё без цены: ${names}. Когда подберём, добавим сумму и обновим счёт.`
  }
  if (state === 'review') return `В сумму не входит: ${names}.`
  return 'Сумма окончательная.'
}
