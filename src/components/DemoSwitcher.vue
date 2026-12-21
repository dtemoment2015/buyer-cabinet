<script setup lang="ts">
import { FLOW, type StateId } from '../domain/flow'

const model = defineModel<StateId>({ required: true })
</script>

<template>
  <fieldset class="demo">
    <legend>Демо: посмотрите заявку на разных этапах</legend>
    <div class="demo-options">
      <label v-for="s in FLOW" :key="s.id">
        <input v-model="model" type="radio" name="state" :value="s.id" />
        <span>{{ s.demo }}</span>
      </label>
    </div>
  </fieldset>
</template>
