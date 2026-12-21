<script setup lang="ts">
import { STATE_IDS, type StateId } from '../../domain/flow'
import { STATE_NAMES } from '../texts'

const state = defineModel<StateId>({ required: true })
</script>

<template>
  <div class="state-select">
    <label for="state">Этап для просмотра</label>
    <select id="state" v-model="state">
      <option v-for="id in STATE_IDS" :key="id" :value="id">{{ STATE_NAMES[id] }}</option>
    </select>
  </div>
</template>

<style scoped>
.state-select {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 10px;
  max-width: var(--page-width);
  margin: 0 auto;
  padding: 12px 24px 0;
  color: var(--muted);
  font-size: 14px;
}

select {
  padding: 6px 10px;
  border: 1px solid var(--line);
  border-radius: 0;
  background: #fff;
  color: var(--text);
  font: inherit;
  font-size: 16px;
}

@media (max-width: 640px) {
  .state-select {
    justify-content: space-between;
    padding: 10px 16px 0;
  }
}
</style>
