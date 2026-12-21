<script setup lang="ts">
import { computed } from 'vue'
import { STATES, type StateId } from '../../domain/flow'
import type { Offer, OrderItem, OrderSummary } from '../../domain/order'
import { formatMoney, formatPositions, formatShippingTime } from '../format'
import { MISSING_TEXTS, totalHint } from '../texts'

const props = defineProps<{ items: OrderItem[]; state: StateId; summary: OrderSummary }>()

const missing = computed(() => MISSING_TEXTS[STATES[props.state].missing])

function shippingText({ shippingTime }: Offer): string {
  if (props.state === 'shipped') return 'Отгружено'
  return `Отгрузка: ${shippingTime ? formatShippingTime(shippingTime) : 'срок уточняем'}`
}
</script>

<template>
  <section>
    <h2 id="items-title">Товары</h2>

    <table aria-labelledby="items-title">
      <thead>
        <tr>
          <th scope="col">Товар</th>
          <th scope="col" class="number">Количество</th>
          <th scope="col" class="number">Цена</th>
          <th scope="col" class="number">Сумма</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in items" :key="item.id">
          <td class="name">
            <p>{{ item.offer?.name ?? missing.title }}</p>
            <small class="muted">Вы просили: {{ item.requestedName }}</small>
            <small class="muted">{{ item.offer ? shippingText(item.offer) : missing.hint }}</small>
          </td>
          <td class="number">{{ item.quantity }} {{ item.unit }}</td>
          <template v-if="item.offer">
            <td class="number price">{{ formatMoney(item.offer.price) }}</td>
            <td class="number sum">{{ formatMoney(item.offer.total) }}</td>
          </template>
          <td v-else class="number no-price" colspan="2">Без цены</td>
        </tr>
      </tbody>
    </table>

    <div v-if="summary.offeredCount" class="total">
      <p>
        <span>Итого за {{ formatPositions(summary.offeredCount) }}</span>
        <strong>{{ formatMoney(summary.total) }}</strong>
      </p>
      <small class="muted">{{ totalHint(state, summary) }}</small>
    </div>
  </section>
</template>

<style scoped>
section {
  margin-top: 32px;
}

table {
  width: 100%;
  border: 1px solid var(--line);
  border-collapse: collapse;
}

th {
  background: var(--fill);
  color: var(--muted);
  font-size: 14px;
  font-weight: 400;
  text-align: left;
}

th,
td {
  padding: 11px 14px;
  vertical-align: top;
}

tr + tr,
tbody {
  border-top: 1px solid var(--line);
}

small {
  display: block;
}

.name {
  overflow-wrap: anywhere;
}

.number {
  text-align: right;
  white-space: nowrap;
}

.sum {
  font-weight: 700;
}

.no-price {
  color: var(--muted);
}

.total {
  padding: 14px 14px 0;
  text-align: right;
}

.total strong {
  margin-left: 12px;
  font-size: 20px;
}

@media (max-width: 640px) {
  section {
    margin-top: 26px;
  }

  table,
  tbody {
    display: block;
  }

  thead {
    display: none;
  }

  tbody {
    border-top: 0;
  }

  tr {
    display: grid;
    grid-template-columns: auto 1fr auto;
    gap: 6px;
    padding: 11px 14px;
  }

  td {
    padding: 0;
  }

  .name {
    grid-column: 1 / -1;
  }

  .price {
    text-align: left;
  }

  .price::before {
    content: 'по ';
  }

  .no-price {
    grid-column: 2 / -1;
  }

  .total {
    padding-inline: 0;
    text-align: left;
  }

  .total p {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
  }
}
</style>
