import { describe, expect, it } from 'vitest'
import source from '../src/data/order.json'
import { loadOrder } from '../src/data/loadOrder'
import { applyAction, itemsAt, stageStatus, STAGES, STATE_IDS, STATES } from '../src/domain/flow'
import { summarize } from '../src/domain/order'
import { formatMoney, formatPositions, formatShippingTime } from '../src/ui/format'

const { items } = loadOrder()

describe('суммы', () => {
  it('сумма строки равна цене, умноженной на количество', () => {
    for (const { offer, quantity } of items) {
      if (offer) expect(offer.total).toBe(offer.price * quantity)
    }
  })

  it('итог по подобранным позициям совпадает с заявкой', () => {
    const summary = summarize(items)
    expect(summary.total).toBe(source.totalKopecks)
    expect(summary.offeredCount).toBe(source.processedCount)
    expect(summary.itemCount).toBe(source.totalCount)
  })

  it('у неподобранной позиции нет предложения, а не нулевая цена', () => {
    const pending = source.items.filter((item) => item.status === 'pending')
    expect(pending).toHaveLength(1)
    for (const { id } of pending) expect(items.find((item) => item.id === id)?.offer).toBeNull()
  })
})

describe('этапы', () => {
  it('до подбора предложений нет', () => {
    expect(summarize(itemsAt('received', items)).offeredCount).toBe(0)
  })

  it('платить просим только после согласования', () => {
    for (const id of STATE_IDS) {
      const { payment } = STATES[id]
      const isApproved = stageStatus(id, 'approval') === 'done'
      expect(payment === 'due' || payment === 'paid').toBe(isApproved)
    }
  })

  it('пройденные этапы стоят раньше текущего', () => {
    expect(STAGES.map((stage) => stageStatus('review', stage))).toEqual([
      'done',
      'done',
      'current',
      'ahead',
      'ahead',
    ])
    expect(STAGES.every((stage) => stageStatus('shipped', stage) === 'done')).toBe(true)
  })

  it('действие срабатывает только там, где оно разрешено', () => {
    expect(applyAction('review', 'approve')).toBe('agreed')
    expect(applyAction('review', 'keepSearching')).toBe('matching')
    expect(applyAction('packing', 'approve')).toBe('packing')
  })
})

describe('форматирование', () => {
  const plain = (text: string) => text.replace(/\s/g, ' ')

  it('деньги, количество и срок', () => {
    expect(plain(formatMoney(13178600))).toBe('131 786 ₽')
    expect([1, 3, 9, 11, 21].map((count) => plain(formatPositions(count)))).toEqual([
      '1 позиция',
      '3 позиции',
      '9 позиций',
      '11 позиций',
      '21 позиция',
    ])
    expect(formatShippingTime('2-3 рабочих дня')).toBe('2–3 рабочих дня')
  })
})
