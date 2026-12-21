import { describe, expect, it } from 'vitest'
import { applyAction, FLOW, linesFor, pricedCount, STAGES, totalOf } from '../src/domain/flow'
import { eta, money, plural } from '../src/domain/format'
import { order } from '../src/domain/order'

describe('данные заявки', () => {
  it('сумма строки равна цене, умноженной на количество', () => {
    for (const i of order.items) {
      if (i.unitPriceKopecks !== null) expect(i.lineTotalKopecks).toBe(i.unitPriceKopecks * i.quantity)
    }
  })

  it('9 подобранных позиций дают итог из задания, 131 786 ₽', () => {
    const lines = linesFor(order, 'matching')
    expect(pricedCount(lines)).toBe(9)
    expect(totalOf(lines)).toBe(order.totalKopecks)
    expect(totalOf(lines)).toBe(131_786_00)
  })
})

describe('состояния', () => {
  it('до подбора цен нет ни у одной позиции', () => {
    expect(pricedCount(linesFor(order, 'received'))).toBe(0)
  })

  it('неподобранная позиция не получает нулевую цену ни в одном состоянии', () => {
    for (const s of FLOW) expect(linesFor(order, s.id).find((l) => l.id === 10)?.offer).toBeNull()
  })

  it('этапы идут только вперёд, платить просим после согласования', () => {
    FLOW.forEach((s, i) => {
      expect(s.stage).toBeLessThan(STAGES.length)
      if (i) expect(s.stage).toBeGreaterThanOrEqual(FLOW[i - 1].stage)
      if (s.payment === 'due' || s.payment === 'paid') expect(s.stage).toBeGreaterThan(2)
    })
  })

  it('согласие ведёт к оплате, отказ возвращает к подбору', () => {
    expect(applyAction('agree')).toBe('agreed')
    expect(applyAction('keepLooking')).toBe('matching')
  })
})

describe('форматирование', () => {
  it('деньги, склонения, сроки', () => {
    expect(money(13178600).replace(/\s/g, ' ')).toBe('131 786 ₽')
    const f: [string, string, string] = ['позиция', 'позиции', 'позиций']
    expect([1, 3, 9, 11, 21].map((n) => plural(n, f))).toEqual(['позиция', 'позиции', 'позиций', 'позиций', 'позиция'])
    expect(eta('2-3 рабочих дня после оплаты')).toBe('2–3 рабочих дня после оплаты')
  })
})
