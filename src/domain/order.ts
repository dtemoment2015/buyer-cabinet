// Все суммы в копейках
export interface Offer {
  name: string
  price: number
  total: number
  shippingTime: string | null
}

export interface OrderItem {
  id: number
  requestedName: string
  quantity: number
  unit: string
  // null, пока товар не подобран
  offer: Offer | null
}

export interface Payer {
  name: string
  inn: string
  kpp: string
  address: string
  email: string
  note: string
}

export interface Order {
  number: string
  payer: Payer
  invoice: { number: string; filename: string }
  items: OrderItem[]
}

export interface OrderSummary {
  itemCount: number
  offeredCount: number
  total: number
  missingNames: string[]
}

export function summarize(items: OrderItem[]): OrderSummary {
  return {
    itemCount: items.length,
    offeredCount: items.filter((item) => item.offer).length,
    total: items.reduce((sum, item) => sum + (item.offer?.total ?? 0), 0),
    missingNames: items.filter((item) => !item.offer).map((item) => item.requestedName),
  }
}
