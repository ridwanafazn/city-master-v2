<script setup lang="ts">
import { computed } from 'vue'

type CardVariant = 'default' | 'interactive' | 'elevated'
type CardPadding = 'none' | 'sm' | 'md' | 'lg'

const props = withDefaults(
  defineProps<{
    variant?: CardVariant
    padding?: CardPadding
    tag?: string
  }>(),
  {
    variant: 'default',
    padding: 'md',
    tag: 'div',
  },
)

const classes = computed(() => [
  'ui-card',
  `ui-card--${props.variant}`,
  `ui-card--pad-${props.padding}`,
])
</script>

<template>
  <component :is="tag" :class="classes">
    <header v-if="$slots.header" class="ui-card__header">
      <slot name="header" />
    </header>
    <div class="ui-card__body">
      <slot />
    </div>
    <footer v-if="$slots.footer" class="ui-card__footer">
      <slot name="footer" />
    </footer>
  </component>
</template>

<style scoped>
.ui-card {
  background: var(--color-surface);
  border-radius: var(--radius-card);
  color: var(--color-ink);
  overflow: hidden;
}

.ui-card--interactive {
  transition: background-color var(--motion-fast) var(--ease-exit);
}

.ui-card--interactive:hover {
  background: var(--color-line);
}

.ui-card--elevated {
  background: var(--color-paper);
  box-shadow: var(--shadow-raised);
}

.ui-card--pad-none .ui-card__body {
  padding: 0;
}

.ui-card--pad-sm .ui-card__body {
  padding: var(--space-3);
}

.ui-card--pad-md .ui-card__body {
  padding: var(--space-5);
}

.ui-card--pad-lg .ui-card__body {
  padding: var(--space-6);
}

.ui-card__header {
  padding: var(--space-4) var(--space-5);
  border-bottom: 1px solid var(--color-line);
}

.ui-card__footer {
  padding: var(--space-4) var(--space-5);
  border-top: 1px solid var(--color-line);
}

@media (max-width: 640px) {
  .ui-card--pad-lg .ui-card__body {
    padding: var(--space-5);
  }
}
</style>
