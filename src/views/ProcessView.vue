<template>
  <div class="ui-v2-scope public-page">
    <header class="public-top">
      <RouterLink to="/" class="brand">JYMZ</RouterLink>
      <RouterLink to="/auth/sign-in" class="text-link">Masuk</RouterLink>
    </header>

    <main v-if="store.error" class="public-main process">
      <h1>Program belum jadi</h1>
      <p role="alert">{{ store.error }}</p>
      <p>Isian Anda masih ada, jadi tidak perlu mengisi ulang.</p>
      <div class="page-actions">
        <AppButton @click="store.generateWeeklySchedule()">Coba lagi</AppButton>
        <AppButton variant="secondary" @click="router.push('/')">Ubah isian</AppButton>
      </div>
    </main>

    <main v-else class="public-main process" aria-busy="true">
      <h1>Menyusun program Anda</h1>
      <p role="status">
        Latihan dipilih sesuai hari, alat, dan cedera yang Anda isi. Hasilnya
        terbuka sendiri.
      </p>
      <div class="process__days" aria-hidden="true">
        <span
          v-for="day in store.userProfile.available_days"
          :key="day"
          :class="dayTone(day)"
          :style="{ animationDelay: `${day * 160}ms` }"
        >{{ day }}</span>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import AppButton from '../components/ui-v2/AppButton.vue'
import { dayTone } from '../lib/dayTone'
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
.process {
  display: grid;
  justify-items: start;
  gap: 14px;
  padding-top: 32px;
}

.process h1,
.process p {
  max-width: 48ch;
  margin: 0;
}

.process h1 {
  max-width: 14ch;
  font-size: var(--text-display);
  line-height: 0.92;
}

.process__days {
  display: flex;
  width: 100%;
  gap: 8px;
  margin-top: 24px;
}

.process__days span {
  flex: 1 1 0;
  height: 260px;
  padding: 18px 20px;
  border-radius: var(--radius-card);
  animation: day-rise 1.4s var(--ease-entrance) infinite alternate both;
  background: var(--tone);
  color: var(--on-tone);
  font-family: var(--font-display);
  font-size: 3rem;
  font-weight: 700;
  line-height: 1;
  box-shadow: var(--shadow-mid);
}

@keyframes day-rise {
  from {
    transform: translateY(28px);
    opacity: 0.35;
  }
}

@media (max-width: 767px) {
  .process__days span {
    height: 200px;
    padding: 14px 12px;
    font-size: 2.25rem;
  }
}
</style>
