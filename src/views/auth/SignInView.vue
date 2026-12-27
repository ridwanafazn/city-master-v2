<template>
  <AuthShell title="Masuk" description="Buka program dan catatan latihan Anda.">
    <form class="auth-form" novalidate @submit.prevent="submit">
      <div v-if="route.query.deleted === '1'" class="note note--ok" role="status">
        Permintaan penghapusan akun diterima. Akun langsung nonaktif, dan datanya
        dihapus permanen setelah masa tenggang 30 hari.
      </div>
      <div v-if="route.query.reset === '1'" class="note note--ok" role="status">
        Password baru tersimpan. Silakan masuk.
      </div>

      <AppInput
        v-model="email"
        label="Email"
        type="email"
        autocomplete="email"
        placeholder="nama@email.com"
        required
        :error="emailError"
      />
      <AppInput
        v-model="password"
        label="Password"
        type="password"
        autocomplete="current-password"
        placeholder="Password Anda"
        required
        :error="passwordError"
      />

      <p v-if="formError" class="note note--error" role="alert">{{ formError }}</p>
      <p v-if="!isAuthConfigured" class="note" role="status">
        Login belum aktif di lingkungan ini.
      </p>

      <AppButton type="submit" block size="lg" :loading="submitting">
        {{ submitting ? 'Memeriksa' : 'Masuk' }}
      </AppButton>
    </form>

    <p class="auth-switch">
      <RouterLink class="text-link" :to="{ name: 'reset-password' }">Lupa password?</RouterLink>
    </p>
    <p class="auth-switch">
      Belum punya akun?
      <RouterLink class="text-link" :to="{ name: 'sign-up', query: { redirectTo } }">Buat akun</RouterLink>
    </p>
  </AuthShell>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AuthShell from '../../components/auth/AuthShell.vue'
import AppButton from '../../components/ui-v2/AppButton.vue'
import AppInput from '../../components/ui-v2/AppInput.vue'
import { isAuthConfigured } from '../../lib/auth'
import { safeRedirect } from '../../lib/navigation'
import { useAuthStore } from '../../stores/authStore'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const email = ref('')
const password = ref('')
const emailError = ref('')
const passwordError = ref('')
const formError = ref('')
const submitting = ref(false)
const redirectTo = computed(() => safeRedirect(route.query.redirectTo))

onMounted(() => {
  auth.error = null
  void auth.initialize().then(() => {
    if (auth.isAuthenticated) {
      void router.replace(auth.profileComplete ? redirectTo.value : '/app/onboarding')
    }
  })
})

function validate(): boolean {
  emailError.value = ''
  passwordError.value = ''
  formError.value = ''
  if (!email.value.trim()) emailError.value = 'Email wajib diisi.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
    emailError.value = 'Format email belum benar.'
  }
  if (!password.value) passwordError.value = 'Password wajib diisi.'
  return !emailError.value && !passwordError.value
}

async function submit() {
  if (!validate()) return
  submitting.value = true
  try {
    const ok = await auth.signIn(email.value.trim(), password.value)
    if (ok) {
      await router.replace(auth.profileComplete ? redirectTo.value : '/app/onboarding')
    } else {
      formError.value = auth.error || 'Gagal masuk. Periksa email dan password.'
    }
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.auth-form {
  display: grid;
  gap: 18px;
}

.auth-switch {
  margin: 14px 0 0;
}
</style>
