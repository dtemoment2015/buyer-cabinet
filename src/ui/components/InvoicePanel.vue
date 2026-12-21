<script setup lang="ts">
import { computed } from 'vue'
import { STATES, type StateId } from '../../domain/flow'
import type { Order, OrderSummary } from '../../domain/order'
import { formatMoney, formatPositions } from '../format'
import { PAYMENT_TEXTS } from '../texts'

const props = defineProps<{
  state: StateId
  summary: OrderSummary
  invoice: Order['invoice']
}>()

const payment = computed(() => STATES[props.state].payment)
const hasInvoice = computed(() => payment.value !== 'noInvoice')
const fileUrl = computed(() => import.meta.env.BASE_URL + props.invoice.filename)
</script>

<template>
  <section>
    <h2>Счёт</h2>
    <template v-if="hasInvoice">
      <p class="total">{{ formatMoney(summary.total) }}</p>
      <p class="muted">за {{ formatPositions(summary.offeredCount) }} из {{ summary.itemCount }}</p>
    </template>
    <p class="payment">{{ PAYMENT_TEXTS[payment].status }}</p>
    <p class="muted">{{ PAYMENT_TEXTS[payment].hint }}</p>

    <template v-if="hasInvoice">
      <div class="actions">
        <a
          class="button"
          :class="{ 'button-main': payment === 'due' }"
          :href="fileUrl"
          :download="`Счёт ${invoice.number}.pdf`"
        >
          Скачать счёт
        </a>
      </div>
      <small class="muted">PDF, учебный, не для оплаты</small>
    </template>
  </section>
</template>

<style scoped>
section {
  padding: 20px;
  border-left: 1px solid var(--line);
}

.payment {
  margin-top: 6px;
  font-weight: 700;
}

.total {
  font-size: 24px;
  font-weight: 700;
}

small {
  display: block;
  margin-top: 6px;
}

@media (max-width: 640px) {
  section {
    padding: 16px 14px;
    border-top: 1px solid var(--line);
    border-left: 0;
  }
}
</style>
