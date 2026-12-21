<script setup lang="ts">
import { FLOW, type StateId } from '../domain/flow'

const model = defineModel<StateId>({ required: true })
</script>

<template>
  <div class="demo">
    <label for="demo-state">Этап для просмотра</label>
    <select id="demo-state" v-model="model">
      <option v-for="s in FLOW" :key="s.id" :value="s.id">{{ s.demo }}</option>
    </select>
  </div>
</template>
