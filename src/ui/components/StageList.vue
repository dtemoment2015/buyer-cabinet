<script setup lang="ts">
import { computed } from 'vue'
import { STAGES, STATES, stageStatus, type StateId } from '../../domain/flow'
import { STAGE_NAMES } from '../texts'

const props = defineProps<{ state: StateId }>()

const currentNote = computed(() => {
  const { payment, needsBuyer } = STATES[props.state]
  if (payment === 'due') return 'После оплаты'
  return needsBuyer ? 'Ждём ответа' : 'Сейчас'
})

const stages = computed(() =>
  STAGES.map((stage) => {
    const status = stageStatus(props.state, stage)
    const notes = { done: 'Готово', current: currentNote.value, ahead: 'Впереди' }
    return { stage, status, note: notes[status] }
  }),
)
</script>

<template>
  <ol aria-label="Этапы заявки">
    <li
      v-for="{ stage, status, note } in stages"
      :key="stage"
      :class="status"
      :aria-current="status === 'current' ? 'step' : undefined"
    >
      <span>{{ STAGE_NAMES[stage] }}</span>
      <small>{{ note }}</small>
    </li>
  </ol>
</template>

<style scoped>
ol {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  border: 1px solid var(--line);
  list-style: none;
}

li {
  display: flex;
  flex-direction: column;
  padding: 10px 14px;
  color: var(--muted);
}

li + li {
  border-left: 1px solid var(--line);
}

.done {
  background: var(--fill);
  color: var(--text);
}

.current {
  background: var(--accent);
  color: #fff;
}

@media (max-width: 640px) {
  ol {
    grid-template-columns: 1fr;
  }

  li {
    flex-direction: row;
    justify-content: space-between;
    align-items: baseline;
    padding: 7px 14px;
  }

  li + li {
    border-top: 1px solid var(--line);
    border-left: 0;
  }
}
</style>
