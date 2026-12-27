<script setup lang="ts">
import { computed } from 'vue'
import { IconError, IconCheckCircle, IconInfo, IconOffline, IconClose } from '../../lib/icons'
import IconButton from './IconButton.vue'

type ToastVariant = 'success' | 'error' | 'info' | 'offline'

const props = withDefaults(
  defineProps<{
    title: string
    message?: string
    variant?: ToastVariant
    dismissible?: boolean
  }>(),
  {
    message: '',
    variant: 'info',
    dismissible: true,
  },
)

const emit = defineEmits<{
  dismiss: []
}>()

const icon = computed(() => {
  if (props.variant === 'success') return IconCheckCircle
  if (props.variant === 'error') return IconError
  if (props.variant === 'offline') return IconOffline
  return IconInfo
})

const role = computed(() => (props.variant === 'error' || props.variant === 'offline' ? 'alert' : 'status'))
</script>

<template>
  <div
    class="ui-toast"
    :class="`ui-toast--${variant}`"
    :role="role"
    :aria-live="role === 'alert' ? 'assertive' : 'polite'"
    aria-atomic="true"
  >
    <component :is="icon" class="ui-toast__icon" :size="22" aria-hidden="true" />
    <div class="ui-toast__copy">
      <p class="ui-toast__title">{{ title }}</p>
      <p v-if="message" class="ui-toast__message">{{ message }}</p>
    </div>
    <div v-if="$slots.action" class="ui-toast__action">
      <slot name="action" />
    </div>
    <IconButton v-if="dismissible" label="Tutup notifikasi" variant="ghost" @click="emit('dismiss')">
      <IconClose :size="22" />
    </IconButton>
  </div>
</template>

<style scoped>
.ui-toast {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  width: 100%;
  padding: 12px 12px 12px 14px;
  border-radius: var(--radius-card);
  background: var(--color-surface);
  box-shadow: var(--shadow-high);
}

.ui-toast__icon {
  flex: 0 0 auto;
  margin-top: 1px;
}

.ui-toast__copy {
  flex: 1 1 auto;
  min-width: 0;
}

.ui-toast__title {
  margin: 0;
  color: var(--color-ink);
  font-size: var(--text-small);
  font-weight: 600;
  line-height: 1.4;
}

.ui-toast__message {
  margin: 2px 0 0;
  color: var(--color-muted);
  font-size: var(--text-small);
  line-height: 1.45;
}

.ui-toast__action {
  flex: 0 0 auto;
  align-self: center;
}

.ui-toast--success .ui-toast__icon {
  color: var(--color-success-ink);
}

.ui-toast--error .ui-toast__icon {
  color: var(--color-danger);
}

.ui-toast--info .ui-toast__icon {
  color: var(--color-data);
}

.ui-toast--offline .ui-toast__icon {
  color: var(--color-warning);
}
</style>
