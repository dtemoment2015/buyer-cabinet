<script setup lang="ts">
import { STAGES, type FlowState } from '../domain/flow'

const props = defineProps<{ state: FlowState }>()

const isDone = (i: number) => props.state.finished || i < props.state.stage
const isCurrent = (i: number) => !props.state.finished && i === props.state.stage

function note(i: number): string {
  if (isDone(i)) return 'Готово'
  if (!isCurrent(i)) return 'Впереди'
  if (props.state.payment === 'due') return 'После оплаты'
  return props.state.id === 'review' ? 'Ждём ответа' : 'Сейчас'
}
</script>

<template>
  <ol class="stages" aria-label="Этапы заявки">
    <li
      v-for="(name, i) in STAGES"
      :key="name"
      :class="{ done: isDone(i), current: isCurrent(i) }"
      :aria-current="isCurrent(i) ? 'step' : undefined"
    >
      <span>{{ name }}</span>
      <span class="small">{{ note(i) }}</span>
    </li>
  </ol>
</template>
