<script setup lang="ts">
import { computed, ref } from 'vue'
import { STATES, type Action, type StateId } from '../../domain/flow'
import type { OrderSummary } from '../../domain/order'
import { actionText, statusText } from '../texts'
import ApproveDialog from './ApproveDialog.vue'

const props = defineProps<{ state: StateId; summary: OrderSummary }>()
const emit = defineEmits<{ action: [action: Action] }>()

const rule = computed(() => STATES[props.state])
const text = computed(() => statusText(props.state, props.summary))
const dialog = ref<InstanceType<typeof ApproveDialog>>()

function handleClick(action: Action) {
  // После согласия состав заказа уже не поменять, поэтому переспрашиваем
  if (action === 'approve') dialog.value?.open()
  else emit('action', action)
}
</script>

<template>
  <section :class="{ attention: rule.needsBuyer }">
    <div aria-live="polite">
      <h2>{{ text.title }}</h2>
      <p>{{ text.now }}</p>
      <p>{{ text.next }}</p>
      <p class="need">{{ text.need }}</p>
    </div>

    <div v-if="rule.actions.length" class="actions">
      <button
        v-for="action in rule.actions"
        :key="action"
        type="button"
        class="button"
        :class="{ 'button-main': rule.needsBuyer && action === 'approve' }"
        @click="handleClick(action)"
      >
        {{ actionText(action, state, summary) }}
      </button>
    </div>

    <ApproveDialog ref="dialog" :summary="summary" @confirm="emit('action', 'approve')" />
  </section>
</template>

<style scoped>
section {
  padding: 20px;
}

.attention {
  outline: 2px solid var(--accent);
}

p {
  margin-top: 4px;
}

.need {
  margin-top: 12px;
  font-weight: 700;
}

@media (max-width: 640px) {
  section {
    padding: 16px 14px;
  }
}
</style>
