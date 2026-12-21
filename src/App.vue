<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import DemoSwitcher from './components/DemoSwitcher.vue'
import InvoicePanel from './components/InvoicePanel.vue'
import ItemsList from './components/ItemsList.vue'
import StageTrack from './components/StageTrack.vue'
import StatusPanel from './components/StatusPanel.vue'
import { applyAction, DEFAULT_STATE, getState, isStateId, linesFor, type ActionId, type StateId } from './domain/flow'
import { order } from './domain/order'

// Состояние живёт в адресе (?state=review), чтобы проверяющий мог прислать ссылку на нужный экран.
const fromUrl = new URLSearchParams(location.search).get('state')
const stateId = ref<StateId>(isStateId(fromUrl) ? fromUrl : DEFAULT_STATE)

watch(stateId, (id) => {
  const url = new URL(location.href)
  url.searchParams.set('state', id)
  history.replaceState(null, '', url)
})

const state = computed(() => getState(stateId.value))
const lines = computed(() => linesFor(order, stateId.value))
const act = (action: ActionId) => (stateId.value = applyAction(action))
</script>

<template>
  <DemoSwitcher v-model="stateId" />

  <main>
    <h1>Заявка № {{ order.number }}</h1>

    <StageTrack :state="state" />
    <div class="pair">
      <StatusPanel :state="state" @act="act" />
      <InvoicePanel :state="state" :lines="lines" :invoice="order.invoice" />
    </div>
    <ItemsList :lines="lines" :state="state" />

    <section>
      <h2>Плательщик</h2>
      <dl class="payer">
        <dt>Организация</dt><dd>{{ order.payer.name }}</dd>
        <dt>ИНН / КПП</dt><dd>{{ order.payer.inn }} / {{ order.payer.kpp }}</dd>
        <dt>Адрес</dt><dd>{{ order.payer.address }}</dd>
        <dt>Почта</dt><dd>{{ order.payer.email }}</dd>
      </dl>
      <p class="grey small">{{ order.payer.note }}</p>
    </section>
  </main>
</template>
