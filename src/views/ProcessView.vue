<template>
  <div class="ui-v2-scope public-page">
    <header class="public-top">
      <RouterLink to="/" class="public-brand">JYMZ</RouterLink>
      <RouterLink to="/auth/sign-in" class="text-link">Masuk</RouterLink>
    </header>

    <main v-if="store.error" class="process-main">
      <h1>Program belum jadi</h1>
      <p role="alert">{{ store.error }}</p>
      <p>Isian Anda masih ada, jadi tidak perlu mengisi ulang.</p>
      <div class="process-actions">
        <AppButton @click="store.generateWeeklySchedule()">Coba lagi</AppButton>
        <AppButton variant="secondary" @click="router.push('/')">Ubah isian</AppButton>
      </div>
    </main>

    <main v-else class="process-main" aria-busy="true">
      <h1>Menyusun program Anda</h1>
      <p role="status">
        Latihan dipilih sesuai hari, alat, dan cedera yang Anda isi. Hasilnya
        terbuka sendiri.
      </p>
      <div class="process-rows" aria-hidden="true">
        <Skeleton v-for="day in store.userProfile.available_days" :key="day" height="3.5rem" />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import AppButton from '../components/ui-v2/AppButton.vue'
import Skeleton from '../components/ui-v2/Skeleton.vue'
import { useFitnessStore } from '../stores/fitnessStore'

const router = useRouter()
const store = useFitnessStore()

function leaveWhenDone() {
  if (store.isProcessing || store.error) return
  void router.replace(store.recommendationResult ? '/dashboard' : '/')
}

watch(() => store.isProcessing, leaveWhenDone)
onMounted(leaveWhenDone)
</script>

<style scoped>
.public-page {
  min-height: 100vh;
  background: var(--color-paper);
  color: var(--color-ink);
}

.public-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  max-width: var(--content-max);
  margin: 0 auto;
  padding: 20px var(--gutter-mobile);
  border-bottom: 1px solid var(--color-line);
}

.public-brand {
  display: inline-flex;
  align-items: center;
  min-height: var(--touch-target);
  color: var(--color-ink);
  font-size: 1.5rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  text-decoration: none;
}

.public-top__actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.text-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: var(--touch-target);
  min-height: var(--touch-target);
  color: var(--color-signal-strong);
  font-size: var(--text-small);
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 0.18em;
}

.process-main {
  display: grid;
  justify-items: start;
  gap: 12px;
  max-width: 720px;
  margin: 0 auto;
  padding: 48px var(--gutter-mobile) 64px;
}

.process-main h1,
.process-main p {
  margin: 0;
}

.process-main h1 {
  font-size: var(--text-h1);
}

.process-main p {
  max-width: 58ch;
  color: var(--color-muted);
}

.process-rows {
  display: grid;
  gap: 12px;
  width: 100%;
  margin-top: 16px;
}

.process-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}

@media (min-width: 641px) {
  .public-top,
  .process-main {
    padding-left: var(--gutter-desktop);
    padding-right: var(--gutter-desktop);
  }
}
</style>
