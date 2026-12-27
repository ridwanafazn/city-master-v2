<script setup lang="ts">
import { PhTray } from '@phosphor-icons/vue'

withDefaults(
  defineProps<{
    title: string
    description?: string
  }>(),
  {
    description: '',
  },
)
</script>

<template>
  <section class="ui-empty">
    <div class="ui-empty__icon" aria-hidden="true">
      <slot name="icon">
        <PhTray :size="40" />
      </slot>
    </div>
    <h3 class="ui-empty__title">{{ title }}</h3>
    <p v-if="description" class="ui-empty__description">{{ description }}</p>
    <div v-if="$slots.action" class="ui-empty__action">
      <slot name="action" />
    </div>
  </section>
</template>

<style scoped>
.ui-empty {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  padding: 32px 28px;
  border-radius: var(--radius-card);
  background: var(--color-surface);
  box-shadow: var(--shadow-mid);
}

.ui-empty__icon {
  color: var(--color-ink);
}

.ui-empty__title {
  margin: 0;
  font-size: var(--text-h2);
  line-height: var(--leading-snug);
}

.ui-empty__description {
  max-width: 52ch;
  margin: 0;
  color: var(--color-muted);
  font-size: var(--text-body);
  line-height: var(--leading-relaxed);
}

.ui-empty__action {
  margin-top: var(--space-3);
}
</style>
