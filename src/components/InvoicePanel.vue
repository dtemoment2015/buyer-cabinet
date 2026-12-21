<script setup lang="ts">
import { computed } from 'vue'
import { pricedCount, totalOf, type FlowState, type Line, type Payment } from '../domain/flow'
import { money, positions } from '../domain/format'

const props = defineProps<{
  state: FlowState
  lines: Line[]
  invoice: { number: string; filename: string; note: string }
}>()

const PAYMENT: Record<Payment, { label: string; hint: string }> = {
  none: { label: 'Счёта пока нет', hint: 'Счёт появится, когда подберём товары.' },
  early: { label: 'Не оплачен', hint: 'Платить пока рано: состав заказа ещё не согласован.' },
  due: { label: 'Ждёт оплаты', hint: 'Счёт окончательный, можно платить.' },
  paid: { label: 'Оплачен', hint: 'Оплата получена полностью.' },
}

const payment = computed(() => PAYMENT[props.state.payment])
const count = computed(() => pricedCount(props.lines))
const fileUrl = `${import.meta.env.BASE_URL}${props.invoice.filename}`
</script>

<template>
  <section class="invoice" aria-labelledby="invoice-title">
    <h2 id="invoice-title">Счёт и оплата</h2>
    <p class="pay" :class="state.payment">{{ payment.label }}</p>

    <template v-if="count">
      <p class="sum">{{ money(totalOf(lines)) }}</p>
      <p class="muted">за {{ positions(count) }} из {{ lines.length }}</p>
      <a
        class="btn"
        :class="{ primary: state.payment === 'due' }"
        :href="fileUrl"
        :download="`Счёт ${invoice.number}.pdf`"
      >
        Скачать счёт, PDF
      </a>
    </template>

    <p class="hint">{{ payment.hint }}</p>
    <p v-if="count" class="note">№ {{ invoice.number }}. {{ invoice.note }}</p>
  </section>
</template>
