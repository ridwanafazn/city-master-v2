<template>
  <AuthShell
    :title="token ? 'Buat password baru' : 'Lupa password'"
    :description="
      token
        ? 'Password baru langsung menggantikan password lama.'
        : 'Kami kirim tautan untuk membuat password baru ke email Anda.'
    "
  >
    <p v-if="sent" class="auth-notice" role="status">
      Jika {{ email.trim() }} terdaftar, tautan reset sudah dikirim. Periksa juga folder spam.
    </p>

    <form v-else class="auth-form" novalidate @submit.prevent="submit">
      <p v-if="linkInvalid" class="auth-alert" role="alert">
        Tautan reset tidak valid atau sudah kedaluwarsa. Minta tautan baru.
      </p>

      <template v-if="token">
        <AppInput
          v-model="password"
          label="Password baru"
          type="password"
          autocomplete="new-password"
          hint="Minimal 8 karakter."
          required
          :error="fieldError"
        />
        <AppInput
          v-model="confirmation"
          label="Ulangi password baru"
          type="password"
          autocomplete="new-password"
          required
          :error="confirmationError"
        />
      </template>
      <AppInput
        v-else
        v-model="email"
        label="Email"
        type="email"
        autocomplete="email"
        placeholder="nama@email.com"
        required
        :error="fieldError"
      />

      <p v-if="formError" class="auth-alert" role="alert">{{ formError }}</p>
      <AppButton type="submit" block :loading="submitting">
        {{ token ? 'Simpan password' : 'Kirim tautan' }}
      </AppButton>
    </form>

    <p v-if="token" class="auth-switch">
      <RouterLink :to="{ name: 'reset-password' }">Minta tautan baru</RouterLink>
    </p>
    <p class="auth-switch">
      <RouterLink :to="{ name: 'sign-in' }">Kembali ke halaman masuk</RouterLink>
    </p>
  </AuthShell>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AuthShell from '../../components/auth/AuthShell.vue'
import AppButton from '../../components/ui-v2/AppButton.vue'
import AppInput from '../../components/ui-v2/AppInput.vue'
import { useAuthStore } from '../../stores/authStore'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

// Neon Auth sends the email link back here with ?token= or ?error=INVALID_TOKEN.
const token = computed(() => (typeof route.query.token === 'string' ? route.query.token : ''))
const linkInvalid = computed(() => Boolean(route.query.error))

const email = ref('')
const password = ref('')
const confirmation = ref('')
const fieldError = ref('')
const confirmationError = ref('')
const formError = ref('')
const submitting = ref(false)
const sent = ref(false)

watch(token, () => {
  fieldError.value = ''
  formError.value = ''
})

function validate(): boolean {
  fieldError.value = ''
  confirmationError.value = ''
  formError.value = ''
  if (!token.value) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      fieldError.value = 'Isi email yang benar.'
    }
  } else if (password.value.length < 8) {
    fieldError.value = 'Password minimal 8 karakter.'
  } else if (password.value !== confirmation.value) {
    confirmationError.value = 'Password belum sama.'
  }
  return !fieldError.value && !confirmationError.value
}

async function submit() {
  if (!validate()) return
  submitting.value = true
  try {
    if (!token.value) {
      sent.value = await auth.requestPasswordReset(email.value.trim())
    } else if (await auth.resetPassword(token.value, password.value)) {
      await router.replace({ name: 'sign-in', query: { reset: '1' } })
    }
    formError.value = auth.error ?? ''
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.auth-form {
  display: grid;
  gap: var(--space-4);
}

.auth-notice,
.auth-alert {
  margin: 0;
  padding: 10px 12px;
  border: 1px solid #cfe6bf;
  border-radius: var(--radius-control);
  background: var(--color-success-bg);
  color: var(--color-success-ink);
  font-size: var(--text-small);
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.auth-alert {
  border-color: #f7d1cd;
  background: var(--color-danger-bg);
  color: var(--color-danger);
}

.auth-switch {
  margin: var(--space-4) 0 0;
  font-size: var(--text-small);
}

.auth-switch a {
  display: inline-flex;
  align-items: center;
  min-height: var(--touch-target);
  color: var(--color-signal-strong);
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 0.18em;
}
</style>
