<script setup lang="ts">
import { ref } from 'vue'
import type { ActionId, FlowState } from '../domain/flow'

defineProps<{ state: FlowState }>()
const emit = defineEmits<{ act: [action: ActionId] }>()

const dialog = ref<HTMLDialogElement>()

function run(action: ActionId) {
  // Согласие фиксирует состав заказа, поэтому переспрашиваем. Продолжить поиск можно сразу.
  if (action === 'agree') dialog.value?.showModal()
  else emit('act', action)
}

function confirm() {
  dialog.value?.close()
  emit('act', 'agree')
}
</script>

<template>
  <section class="status" aria-live="polite">
    <h2>{{ state.title }}</h2>
    <p>{{ state.now }}</p>
    <p><span class="muted">Что дальше:</span> {{ state.next }}</p>

    <p class="need" :class="{ required: state.need.required }">{{ state.need.text }}</p>

    <div v-if="state.actions.length" class="actions">
      <button
        v-for="(a, i) in state.actions"
        :key="a.id"
        type="button"
        class="btn"
        :class="{ primary: i === 0 && state.need.required }"
        @click="run(a.id)"
      >
        {{ a.label }}
      </button>
    </div>

    <dialog ref="dialog" aria-labelledby="confirm-title">
      <h3 id="confirm-title">Согласовать 9 позиций на 131 786 ₽?</h3>
      <p>Тройник DN160/110 45° (4 шт.) в заказ не войдёт. Состав и цены зафиксируем, после этого можно платить по счёту.</p>
      <div class="actions">
        <button type="button" class="btn primary" @click="confirm">Согласовать</button>
        <button type="button" class="btn" @click="dialog?.close()">Вернуться</button>
      </div>
    </dialog>
  </section>
</template>
