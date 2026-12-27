<template>
  <div class="injury-picker">
    <div class="chip-grid" role="group" aria-label="Cedera atau area yang dihindari">
      <Chip
        v-for="item in INJURY_OPTIONS"
        :key="item.value"
        :selected="selected.includes(item.value)"
        @toggle="toggle(item.value)"
      >
        {{ item.label }}
      </Chip>
    </div>

    <p class="hint">
      Latihan yang membebani bagian ini tidak akan dipilih.
    </p>

    <div v-if="selected.length && !healthConsent" class="note note--warn" role="status">
      Izin data kesehatan harus aktif sebelum cedera bisa disimpan.
    </div>
  </div>
</template>

<script setup lang="ts">
import Chip from '../ui-v2/Chip.vue'
import { INJURY_OPTIONS } from '../../lib/profileOptions'

withDefaults(
  defineProps<{
    healthConsent?: boolean
  }>(),
  {
    healthConsent: false,
  },
)

const selected = defineModel<string[]>({ required: true })

function toggle(value: string) {
  const index = selected.value.indexOf(value)
  if (index >= 0) selected.value.splice(index, 1)
  else selected.value.push(value)
}
</script>

<style scoped>
.injury-picker {
  display: grid;
  gap: 14px;
}
</style>
