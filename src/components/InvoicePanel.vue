<script setup lang="ts">
import { computed } from 'vue'
import { pricedCount, totalOf, type FlowState, type Line, type Payment } from '../domain/flow'
import { money, positions } from '../domain/format'

const props = defineProps<{
  state: FlowState
  lines: Line[]
  invoice: { number: string; filename: string }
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
  <section class="invoice">
    <div>
      <h2>Счёт</h2>
      <p v-if="count" class="sum">{{ money(totalOf(lines)) }}</p>
      <p>
        <span class="pay" :class="state.payment">{{ payment.label }}</span>
        <span v-if="count" class="grey">, {{ positions(count) }} из {{ lines.length }}</span>
      </p>
      <p class="grey">{{ payment.hint }}</p>
    </div>
    <div v-if="count" class="file">
      <a class="btn" :class="{ main: state.payment === 'due' }" :href="fileUrl" :download="`Счёт ${invoice.number}.pdf`">
        Скачать счёт
      </a>
      <p class="grey small">PDF, учебный, не для оплаты</p>
    </div>
  </section>
</template>
