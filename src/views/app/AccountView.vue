<template>
  <div class="page">
    <header class="page-head">
      <div>
        <h1>Akun</h1>
        <p>Data akun dan izin penggunaan data.</p>
      </div>
      <div class="page-actions">
        <AppButton variant="secondary" :loading="loading" @click="refresh">Refresh</AppButton>
        <AppButton :disabled="!auth.profileComplete" @click="router.push('/app/profile')">
          Ubah profil
        </AppButton>
        <AppButton variant="ghost" @click="signOut">Keluar</AppButton>
      </div>
    </header>

    <p v-if="route.query.onboarding === 'done'" class="note note--ok" role="status">
      Profil tersimpan.
    </p>
    <p v-if="auth.error" class="note note--error" role="alert">{{ auth.error }}</p>

    <div class="split">
      <div class="stack">
        <section aria-labelledby="identity-title">
          <div class="section-head">
            <h2 id="identity-title">Identitas</h2>
            <Badge :variant="auth.profileComplete ? 'success' : 'warning'" dot>
              {{ auth.profileComplete ? 'Profil lengkap' : 'Profil belum lengkap' }}
            </Badge>
          </div>
          <dl class="facts identity-list">
            <div><dt>Nama</dt><dd>{{ auth.displayName }}</dd></div>
            <div><dt>Email</dt><dd>{{ auth.email || 'Belum ada' }}</dd></div>
            <div><dt>Email terverifikasi</dt><dd>{{ auth.user?.emailVerified ? 'Ya' : 'Belum' }}</dd></div>
            <div><dt>Bergabung</dt><dd>{{ createdAtLabel }}</dd></div>
          </dl>
        </section>

        <section aria-labelledby="consent-title">
          <div class="section-head">
            <h2 id="consent-title">Izin data</h2>
            <span class="type-data">{{ activeConsentCount }} dari 4 aktif</span>
          </div>
          <table class="consent-table">
            <caption class="sr-only">Status izin data</caption>
            <tbody>
              <tr v-for="option in CONSENT_OPTIONS" :key="option.value">
                <th scope="row">{{ option.label }}</th>
                <td>
                  <Badge :variant="auth.consents[option.value] ? 'success' : 'neutral'">
                    {{ auth.consents[option.value] ? 'Aktif' : 'Tidak aktif' }}
                  </Badge>
                </td>
              </tr>
              <tr v-if="!Object.keys(auth.consents).length">
                <td colspan="2" class="muted">Belum ada data izin.</td>
              </tr>
            </tbody>
          </table>
          <AppButton class="consent-manage" variant="secondary" size="sm" @click="router.push('/app/profile')">
            Ubah izin
          </AppButton>
        </section>

        <section aria-labelledby="advanced-title">
          <details>
            <summary id="advanced-title">Detail teknis</summary>
            <dl class="facts identity-list">
              <div><dt>ID pengguna</dt><dd>{{ auth.me?.user.id ?? 'Belum ada' }}</dd></div>
              <div><dt>ID login</dt><dd>{{ auth.user?.id ?? 'Belum ada' }}</dd></div>
            </dl>
            <RouterLink to="/app/debug" class="text-link">Periksa koneksi server</RouterLink>
          </details>
        </section>
      </div>

      <aside class="stack rail">
        <section
          v-if="auth.roles.includes('platform_admin')"
          aria-labelledby="admin-title"
        >
          <h2 id="admin-title">Admin</h2>
          <RouterLink to="/app/admin/safety" class="text-link">Laporan keamanan</RouterLink>
        </section>

        <section aria-labelledby="feedback-title">
          <h2 id="feedback-title">Feedback</h2>
          <p class="hint">Lihat lagi feedback yang pernah Anda kirim.</p>
          <RouterLink to="/app/feedback" class="text-link">Riwayat feedback</RouterLink>
        </section>

        <section aria-labelledby="data-title">
          <h2 id="data-title">Download data</h2>
          <p class="hint">
            Salinan data akun bisa didownload dari halaman profil.
          </p>
          <RouterLink to="/app/profile" class="text-link">Buka profil</RouterLink>
        </section>

        <section class="danger" aria-labelledby="danger-title">
          <h2 id="danger-title">Hapus akun</h2>
          <p class="hint">
            Akun langsung nonaktif. Semua data dan login Anda dihapus permanen
            setelah 30 hari.
          </p>
          <p v-if="auth.deletion" class="note note--warn" role="status">
            Dihapus permanen pada
            {{ new Date(auth.deletion.scheduled_for).toLocaleDateString('id-ID') }}
          </p>
          <AppButton variant="danger" size="sm" @click="deleteDialogOpen = true">
            Hapus akun
          </AppButton>
        </section>
      </aside>
    </div>

    <Dialog
      v-model:open="deleteDialogOpen"
      title="Hapus akun ini?"
      description="Akun langsung nonaktif dan tidak bisa diaktifkan lagi dari aplikasi. Data dan login dihapus permanen setelah 30 hari."
      tone="danger"
      confirm-label="Ajukan penghapusan"
      :loading="deleting"
      @confirm="deleteAccount"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppButton from '../../components/ui-v2/AppButton.vue'
import Badge from '../../components/ui-v2/Badge.vue'
import Dialog from '../../components/ui-v2/Dialog.vue'
import { CONSENT_OPTIONS } from '../../lib/profileOptions'
import { useAuthStore } from '../../stores/authStore'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const loading = ref(false)
const deleting = ref(false)
const deleteDialogOpen = ref(false)

const createdAtLabel = computed(() => {
  const value = auth.me?.user.created_at
  return value
    ? new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(new Date(value))
    : '—'
})
const activeConsentCount = computed(
  () => Object.values(auth.consents).filter(Boolean).length,
)

async function refresh() {
  loading.value = true
  try {
    await auth.loadMe()
  } finally {
    loading.value = false
  }
}

async function signOut() {
  await auth.signOut()
  await router.replace({ name: 'sign-in' })
}

async function deleteAccount() {
  deleting.value = true
  try {
    const ok = await auth.requestDeletion()
    if (ok) {
      deleteDialogOpen.value = false
      await router.replace({ name: 'sign-in', query: { deleted: '1' } })
    }
  } finally {
    deleting.value = false
  }
}

onMounted(() => {
  if (!auth.me) void refresh()
})
</script>

<style scoped>
.rail {
  gap: 28px;
}

.rail section > h2 {
  margin: 0 0 6px;
  font-size: var(--text-h3);
}

.danger .note,
.danger .ui-btn {
  margin-top: 14px;
}

.consent-table {
  width: 100%;
  border-collapse: collapse;
}

.consent-table th,
.consent-table td {
  padding: 10px 0;
  text-align: left;
}

.consent-table tr + tr {
  border-top: 1px solid var(--color-line);
}

.consent-table th {
  font-weight: 500;
}

.consent-table td {
  text-align: right;
}

.consent-manage {
  margin-top: 12px;
}

summary {
  min-height: var(--touch-target);
  cursor: pointer;
  font-weight: 600;
  line-height: var(--touch-target);
}
</style>
