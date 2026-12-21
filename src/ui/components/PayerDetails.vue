<script setup lang="ts">
import type { Payer } from '../../domain/order'

defineProps<{ payer: Payer }>()
</script>

<template>
  <section>
    <h2>Плательщик</h2>
    <dl>
      <dt>Организация</dt>
      <dd>{{ payer.name }}</dd>
      <dt>ИНН / КПП</dt>
      <dd>{{ payer.inn }} / {{ payer.kpp }}</dd>
      <dt>Адрес</dt>
      <dd>{{ payer.address }}</dd>
      <dt>Почта</dt>
      <dd>{{ payer.email }}</dd>
    </dl>
    <small class="muted">{{ payer.note }}</small>
  </section>
</template>

<style scoped>
section {
  margin-top: 32px;
}

dl {
  display: grid;
  grid-template-columns: 160px minmax(0, 1fr);
  margin-bottom: 10px;
  border: 1px solid var(--line);
  border-top: 0;
}

dt,
dd {
  padding: 8px 14px;
  border-top: 1px solid var(--line);
  overflow-wrap: anywhere;
}

dt {
  background: var(--fill);
  color: var(--muted);
}

@media (max-width: 640px) {
  section {
    margin-top: 26px;
  }

  dl {
    grid-template-columns: 116px minmax(0, 1fr);
  }
}
</style>
