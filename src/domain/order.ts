import raw from '../data/order.json'

export interface SourceItem {
  id: number
  clientName: string
  supplierName: string | null
  supplierSku: string | null
  quantity: number
  unit: string
  unitPriceKopecks: number | null
  lineTotalKopecks: number | null
  shippingEta: string | null
  status: string
}

export interface Order {
  number: string
  totalKopecks: number
  payer: { name: string; inn: string; kpp: string; address: string; email: string; note: string }
  invoice: { number: string; filename: string; note: string }
  items: SourceItem[]
}

/** Учебные данные из задания. В рабочей версии здесь был бы ответ API. */
export const order: Order = raw
