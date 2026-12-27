<template>
  <span class="figure">
    <img
      v-if="src && failed !== src"
      :src="src"
      :alt="alt"
      :loading="eager ? 'eager' : 'lazy'"
      decoding="async"
      @error="failed = src"
    />
    <PhBarbell v-else-if="fallback" :size="56" aria-hidden="true" />
  </span>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { PhBarbell } from '@phosphor-icons/vue'

withDefaults(
  defineProps<{ src?: string | null; alt?: string; eager?: boolean; fallback?: boolean }>(),
  { src: null, alt: '', eager: false, fallback: true },
)

// Holds the address that failed, so a new exercise in the same spot still loads.
const failed = ref<string | null>(null)
</script>

<style scoped>
.figure {
  display: grid;
  grid-template: minmax(0, 1fr) / minmax(0, 1fr);
  place-items: center;
  min-width: 0;
  min-height: 0;
}

.figure img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}
</style>
