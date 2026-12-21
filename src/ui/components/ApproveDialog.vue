<script setup lang="ts">
import { ref } from 'vue'
import type { OrderSummary } from '../../domain/order'
import { formatMoney, formatPositions } from '../format'

defineProps<{ summary: OrderSummary }>()
const emit = defineEmits<{ confirm: [] }>()

const dialog = ref<HTMLDialogElement>()

function confirm() {
  dialog.value?.close()
  emit('confirm')
}

defineExpose({ open: () => dialog.value?.showModal() })
</script>

<template>
  <dialog ref="dialog" aria-labelledby="approve-title">
    <h2 id="approve-title">
      Согласовать {{ formatPositions(summary.offeredCount) }} на {{ formatMoney(summary.total) }}?
    </h2>
    <p>Не войдёт в заказ: {{ summary.missingNames.join(', ') }}.</p>
    <p>Состав и цены зафиксируем, после этого можно платить по счёту.</p>
    <div class="actions">
      <button type="button" class="button button-main" @click="confirm">Согласовать</button>
      <button type="button" class="button" @click="dialog?.close()">Вернуться</button>
    </div>
  </dialog>
</template>

<style scoped>
dialog {
  width: calc(100% - 32px);
  max-width: 440px;
  margin: auto;
  padding: 22px;
  border: 1px solid var(--accent);
  color: var(--text);
}

dialog::backdrop {
  background: rgb(0 0 0 / 45%);
}

p {
  margin-top: 6px;
}
</style>
