<script setup lang="ts">
import { computed } from 'vue'
import { PhCircleNotch } from '@phosphor-icons/vue'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
type ButtonSize = 'sm' | 'md' | 'lg'

const props = withDefaults(
  defineProps<{
    variant?: ButtonVariant
    size?: ButtonSize
    type?: 'button' | 'submit' | 'reset'
    loading?: boolean
    disabled?: boolean
    block?: boolean
  }>(),
  {
    variant: 'primary',
    size: 'md',
    type: 'button',
    loading: false,
    disabled: false,
    block: false,
  },
)

const classes = computed(() => [
  'ui-btn',
  `ui-btn--${props.variant}`,
  `ui-btn--${props.size}`,
  {
    'ui-btn--block': props.block,
    'ui-btn--loading': props.loading,
  },
])
</script>

<template>
  <button
    :type="type"
    :class="classes"
    :disabled="disabled || loading"
    :aria-busy="loading ? 'true' : undefined"
  >
    <PhCircleNotch v-if="loading" class="ui-btn__spinner" :size="20" aria-hidden="true" />
    <slot />
  </button>
</template>

<style scoped>
.ui-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 52px;
  border: 0;
  border-radius: var(--radius-control);
  font-family: var(--font-body);
  font-weight: 600;
  line-height: 1.2;
  text-align: center;
  cursor: pointer;
  transition:
    background-color var(--motion-fast) var(--ease-exit),
    transform var(--motion-fast) var(--ease-exit);
}

.ui-btn:active:not(:disabled) {
  box-shadow: none;
  transform: translateY(1px);
}

.ui-btn:focus-visible {
  outline: 3px solid var(--color-ink);
  outline-offset: 2px;
}

.ui-btn:disabled {
  cursor: not-allowed;
  opacity: 0.65;
}

.ui-btn--sm {
  min-height: var(--touch-target);
  padding: 0 18px;
  font-size: var(--text-small);
}

.ui-btn--md {
  padding: 0 24px;
  font-size: var(--text-body);
}

.ui-btn--lg {
  min-height: 60px;
  padding: 0 30px;
  font-size: var(--text-body-lg);
}

.ui-btn--block {
  width: 100%;
}

.ui-btn--primary {
  background: var(--color-ink);
  color: var(--color-on-ink);
  box-shadow: var(--shadow-low);
}

.ui-btn--primary:hover:not(:disabled) {
  background: var(--color-ink-hover);
}

.ui-btn--secondary {
  background: var(--color-raised);
  color: var(--color-ink);
  box-shadow: var(--shadow-edge);
}

.ui-btn--secondary:hover:not(:disabled) {
  background: var(--color-raised-hover);
}

.ui-btn--ghost {
  background: transparent;
  color: inherit;
}

.ui-btn--ghost:hover:not(:disabled) {
  background: color-mix(in srgb, currentColor 12%, transparent);
}

.ui-btn--danger {
  background: var(--color-danger-solid);
  color: #ffffff;
  box-shadow: var(--shadow-low);
}

.ui-btn--danger:hover:not(:disabled) {
  background: var(--color-danger-hover);
}

.ui-btn__spinner {
  animation: ui-btn-spin 0.8s linear infinite;
  flex: 0 0 auto;
}

@keyframes ui-btn-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
