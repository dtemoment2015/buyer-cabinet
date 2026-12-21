import type { Order, OrderItem } from '../domain/order'
import source from './order.json'

type SourceItem = (typeof source.items)[number]

function toItem(item: SourceItem): OrderItem {
  const { supplierName, unitPriceKopecks, lineTotalKopecks } = item
  const isOffered = supplierName !== null && unitPriceKopecks !== null && lineTotalKopecks !== null

  return {
    id: item.id,
    requestedName: item.clientName,
    quantity: item.quantity,
    unit: item.unit,
    offer: isOffered
      ? {
          name: supplierName,
          price: unitPriceKopecks,
          total: lineTotalKopecks,
          shippingTime: item.shippingEta,
        }
      : null,
  }
}

// Когда появится API, поменять нужно будет только этот файл
export function loadOrder(): Order {
  const { number, payer, invoice, items } = source
  return { number, payer, invoice, items: items.map(toItem) }
}
