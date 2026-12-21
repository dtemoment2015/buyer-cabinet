const rubles = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 })
const pluralRules = new Intl.PluralRules('ru-RU')

const POSITION_FORMS: Record<string, string> = {
  one: 'позиция',
  few: 'позиции',
  many: 'позиций',
}

export function formatMoney(kopecks: number): string {
  return `${rubles.format(kopecks / 100)}\u00a0₽`
}

export function formatPositions(count: number): string {
  return `${count}\u00a0${POSITION_FORMS[pluralRules.select(count)]}`
}

// 2-3 дня меняем на 2–3 дня
export function formatShippingTime(value: string): string {
  return value.replace(/(\d)-(\d)/, '$1–$2')
}
