<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import DemoSwitcher from './components/DemoSwitcher.vue'
import InvoicePanel from './components/InvoicePanel.vue'
import ItemsTable from './components/ItemsTable.vue'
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

  <main class="page">
    <header class="head">
      <h1>Заявка № {{ order.number }}</h1>
      <p>{{ order.payer.name }}</p>
    </header>

    <div class="top">
      <StatusPanel :state="state" @act="act" />
      <InvoicePanel :state="state" :lines="lines" :invoice="order.invoice" />
      <StageTrack :state="state" />
    </div>

    <ItemsTable :lines="lines" :state="state" />

    <section class="payer" aria-labelledby="payer-title">
      <h2 id="payer-title">Реквизиты плательщика</h2>
      <dl>
        <div><dt>Организация</dt><dd>{{ order.payer.name }}</dd></div>
        <div><dt>ИНН</dt><dd>{{ order.payer.inn }}</dd></div>
        <div><dt>КПП</dt><dd>{{ order.payer.kpp }}</dd></div>
        <div><dt>Адрес</dt><dd>{{ order.payer.address }}</dd></div>
        <div><dt>Почта</dt><dd>{{ order.payer.email }}</dd></div>
      </dl>
      <p class="note">{{ order.payer.note }}</p>
    </section>
  </main>
</template>
