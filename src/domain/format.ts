const rub = new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 0, maximumFractionDigits: 2 })

/** Деньги хранятся в копейках целым числом, в рубли переводим только при показе. */
export const money = (kopecks: number): string => `${rub.format(kopecks / 100)}\u00a0₽`

/** plural(9, ['позиция', 'позиции', 'позиций']) → «позиций» */
export function plural(n: number, forms: [string, string, string]): string {
  const tens = n % 100
  const ones = n % 10
  if (tens > 10 && tens < 20) return forms[2]
  if (ones === 1) return forms[0]
  if (ones > 1 && ones < 5) return forms[1]
  return forms[2]
}

export const positions = (n: number): string =>
  `${n}\u00a0${plural(n, ['позиция', 'позиции', 'позиций'])}`

export const eta = (value: string): string => value.replace(/(\d)-(\d)/, '$1–$2')
