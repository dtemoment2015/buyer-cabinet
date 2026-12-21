<script setup lang="ts">
import { computed } from 'vue'
import { pricedCount, totalOf, type FlowState, type Line, type LineStatus } from '../domain/flow'
import { eta, money, positions } from '../domain/format'

const props = defineProps<{ lines: Line[]; state: FlowState }>()

const MISSING: Record<Exclude<LineStatus, 'offered'>, { title: string; text: string }> = {
  queued: { title: 'Ждёт подбора', text: 'Цена появится после подбора' },
  searching: { title: 'Ещё подбираем', text: 'Цены пока нет, в итог не входит' },
  notFound: { title: 'Не нашли у поставщиков', text: 'В предложение и счёт не входит' },
  excluded: { title: 'Не вошло в заказ', text: 'Вы согласовали заказ без этой позиции' },
}
const missing = (s: LineStatus) => MISSING[s as Exclude<LineStatus, 'offered'>]

const count = computed(() => pricedCount(props.lines))
const totalNote = computed(() => {
  if (props.state.id === 'matching')
    return 'Итог может вырасти: тройник DN160/110 45° (4 шт.) ещё без цены. Подберём, добавим его сумму и обновим счёт.'
  if (props.state.id === 'review') return 'Тройник DN160/110 45° в сумму не входит. Она изменится, если вы попросите поискать его ещё.'
  return 'Сумма окончательная.'
})
</script>

<template>
  <section>
    <h2>Товары</h2>
    <div class="cols" aria-hidden="true">
      <span>Товар</span><span>Количество</span><span>Цена</span><span>Сумма</span>
    </div>
    <ol class="items">
      <li v-for="l in lines" :key="l.id" :class="l.status">
        <div class="name">
          <p>{{ l.offer ? l.offer.name : missing(l.status).title }}</p>
          <p class="grey small">Вы просили: {{ l.clientName }}</p>
          <p class="grey small">
            <template v-if="!l.offer">{{ missing(l.status).text }}</template>
            <template v-else-if="state.id === 'shipped'">Отгружено</template>
            <template v-else>Отгрузка: {{ l.offer.eta ? eta(l.offer.eta) : 'срок уточняем' }}</template>
          </p>
        </div>
        <p class="qty">{{ l.quantity }} {{ l.unit }}</p>
        <template v-if="l.offer">
          <p class="unit"><span class="by">по </span>{{ money(l.offer.price) }}</p>
          <p class="sum-cell">{{ money(l.offer.total) }}</p>
        </template>
        <p v-else class="no-price grey">Без цены</p>
      </li>
    </ol>

    <div v-if="count" class="total">
      <p><span>Итого за {{ positions(count) }}</span> <strong>{{ money(totalOf(lines)) }}</strong></p>
      <p class="grey small">{{ totalNote }}</p>
    </div>
  </section>
</template>
