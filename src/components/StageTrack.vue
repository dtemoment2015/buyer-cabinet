<script setup lang="ts">
import { STAGES, type FlowState } from '../domain/flow'

const props = defineProps<{ state: FlowState }>()

function status(i: number): 'done' | 'current' | 'todo' {
  if (props.state.finished || i < props.state.stage) return 'done'
  return i === props.state.stage ? 'current' : 'todo'
}

function caption(i: number): string {
  if (status(i) === 'done') return 'Готово'
  if (status(i) === 'todo') return 'Впереди'
  if (props.state.payment === 'due') return 'Начнём после оплаты'
  return props.state.need.required ? 'Ждём вас' : 'Сейчас'
}
</script>

<template>
  <ol class="track" aria-label="Этапы обработки заявки">
    <li
      v-for="(name, i) in STAGES"
      :key="name"
      :class="[status(i), { waiting: status(i) === 'current' && state.need.required }]"
      :aria-current="status(i) === 'current' ? 'step' : undefined"
    >
      <span class="dot" aria-hidden="true">
        <svg v-if="status(i) === 'done'" viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7" /></svg>
      </span>
      <strong>{{ name }}</strong>
      <small>{{ caption(i) }}</small>
    </li>
  </ol>
</template>
