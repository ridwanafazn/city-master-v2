<script setup lang="ts">
type BadgeVariant = 'neutral' | 'signal' | 'data' | 'success' | 'warning' | 'danger' | 'outline'
type BadgeSize = 'sm' | 'md'

withDefaults(
  defineProps<{
    variant?: BadgeVariant
    size?: BadgeSize
    dot?: boolean
  }>(),
  {
    variant: 'neutral',
    size: 'sm',
    dot: false,
  },
)
</script>

<template>
  <span class="ui-badge" :class="[`ui-badge--${variant}`, `ui-badge--${size}`]">
    <span v-if="dot" class="ui-badge__dot" aria-hidden="true" />
    <slot />
  </span>
</template>

<style scoped>
.ui-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border-radius: var(--radius-control);
  font-family: var(--font-body);
  font-size: var(--text-label);
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
}

.ui-badge--sm {
  min-height: 30px;
  padding: 6px 12px;
}

.ui-badge--md {
  min-height: 36px;
  padding: 8px 14px;
}

.ui-badge__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.ui-badge--neutral {
  background: var(--color-raised);
  color: var(--color-ink);
}

.ui-badge--signal {
  background: var(--color-signal);
  color: var(--color-well);
}

.ui-badge--data {
  background: var(--color-data);
  color: var(--color-on-ink);
}

.ui-badge--success {
  background: var(--color-success-bg);
  color: var(--color-success-ink);
}

.ui-badge--warning {
  background: var(--color-warning-bg);
  color: var(--color-warning);
}

.ui-badge--danger {
  background: var(--color-danger-bg);
  color: var(--color-danger);
}

.ui-badge--outline {
  border: 2px solid currentColor;
  background: transparent;
  color: var(--color-ink);
}
</style>
