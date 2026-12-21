<script setup lang="ts">
import { computed } from 'vue'
import { applyAction, itemsAt, type Action } from '../domain/flow'
import { summarize, type Order } from '../domain/order'
import InvoicePanel from './components/InvoicePanel.vue'
import ItemsTable from './components/ItemsTable.vue'
import PayerDetails from './components/PayerDetails.vue'
import StageList from './components/StageList.vue'
import StateSelect from './components/StateSelect.vue'
import StatusPanel from './components/StatusPanel.vue'
import { useStateInUrl } from './useStateInUrl'

const props = defineProps<{ order: Order }>()

// В учебных данных заявка как раз на этом этапе
const state = useStateInUrl('matching')
const items = computed(() => itemsAt(state.value, props.order.items))
const summary = computed(() => summarize(items.value))

function handleAction(action: Action) {
  state.value = applyAction(state.value, action)
}
</script>

<template>
  <StateSelect v-model="state" />

  <main>
    <h1>Заявка № {{ order.number }}</h1>

    <StageList :state="state" />
    <div class="overview">
      <StatusPanel :state="state" :summary="summary" @action="handleAction" />
      <InvoicePanel :state="state" :summary="summary" :invoice="order.invoice" />
    </div>

    <ItemsTable :items="items" :state="state" :summary="summary" />
    <PayerDetails :payer="order.payer" />
  </main>
</template>

<style scoped>
main {
  max-width: var(--page-width);
  margin: 0 auto;
  padding: 28px 24px 56px;
}

h1 {
  margin-bottom: 18px;
}

.overview {
  display: grid;
  grid-template-columns: 3fr 2fr;
  border: 1px solid var(--line);
  border-top: 0;
}

@media (max-width: 640px) {
  main {
    padding: 16px 16px 40px;
  }

  h1 {
    margin-bottom: 14px;
  }

  .overview {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
