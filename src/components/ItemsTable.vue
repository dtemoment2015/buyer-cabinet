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
  <section class="items" aria-labelledby="items-title">
    <h2 id="items-title">Товары</h2>
    <table>
      <thead>
        <tr>
          <th scope="col">№</th>
          <th scope="col">В вашей заявке</th>
          <th scope="col">Предлагаем</th>
          <th scope="col" class="num">Количество</th>
          <th scope="col" class="num">Цена</th>
          <th scope="col" class="num">Сумма</th>
          <th scope="col">Отгрузка</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="l in lines" :key="l.id" :class="l.status">
          <td class="idx">{{ l.id }}</td>
          <td class="asked" data-label="В вашей заявке">{{ l.clientName }}</td>
          <template v-if="l.offer">
            <td class="offer" data-label="Предлагаем">
              {{ l.offer.name }}
              <small v-if="l.offer.sku">Артикул {{ l.offer.sku }}</small>
            </td>
            <td class="num" data-label="Количество">{{ l.quantity }} {{ l.unit }}</td>
            <td class="num" data-label="Цена">{{ money(l.offer.price) }}</td>
            <td class="num total" data-label="Сумма">{{ money(l.offer.total) }}</td>
            <td class="eta" data-label="Отгрузка">
              <template v-if="state.id === 'shipped'">Отгружено</template>
              <template v-else>{{ l.offer.eta ? eta(l.offer.eta) : 'Срок уточняем' }}</template>
            </td>
          </template>
          <template v-else>
            <td class="offer missing" data-label="Предлагаем">
              {{ missing(l.status).title }}
              <small>{{ missing(l.status).text }}</small>
            </td>
            <td class="num" data-label="Количество">{{ l.quantity }} {{ l.unit }}</td>
            <td class="num none"><span aria-label="цены нет">—</span></td>
            <td class="num none"><span aria-label="суммы нет">—</span></td>
            <td class="none"><span aria-label="срока нет">—</span></td>
          </template>
        </tr>
      </tbody>
    </table>

    <div v-if="count" class="grand">
      <p class="grand-line">
        <span>Итого за {{ positions(count) }}</span>
        <strong>{{ money(totalOf(lines)) }}</strong>
      </p>
      <p class="muted">{{ totalNote }}</p>
    </div>
  </section>
</template>
