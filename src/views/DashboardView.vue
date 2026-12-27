<template>
  <div class="ui-v2-scope public-page">
    <header class="public-top">
      <RouterLink to="/" class="brand">JYMZ</RouterLink>
      <RouterLink to="/auth/sign-in" class="text-link">Masuk</RouterLink>
    </header>

    <main v-if="result" class="public-main page">
      <header class="page-head">
        <div>
          <h1>Program mingguan Anda</h1>
          <p>
            {{ result.days.length }} hari latihan untuk {{ splitLabel(result.split_type) }}. BMI Anda
            {{ result.bmi.toLocaleString('id-ID', { maximumFractionDigits: 1 }) }}, kategori {{ bmiLabel(result.bmi_category).toLowerCase() }}.
          </p>
        </div>
        <div class="page-actions">
          <AppButton @click="saveToAccount">Simpan ke akun</AppButton>
          <AppButton variant="secondary" @click="recalibrate">Ubah isian</AppButton>
        </div>
      </header>

      <div v-if="result.warnings?.length" class="note note--warn">
        <p v-for="warning in result.warnings" :key="warning">{{ warningLabel(warning) }}</p>
      </div>

      <WeekPlan v-model="activeDay" :days="result.days" />

      <p class="hint">
        Program ini bukan saran medis. Hentikan latihan yang terasa nyeri dan
        temui dokter jika nyerinya tidak hilang.
      </p>
    </main>

    <main v-else class="public-main">
      <EmptyState title="Belum ada program" description="Isi data latihan dulu untuk membuat program.">
        <template #icon><PhCalendarDots :size="40" /></template>
        <template #action>
          <AppButton @click="recalibrate">Isi data latihan</AppButton>
        </template>
      </EmptyState>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { PhCalendarDots } from '@phosphor-icons/vue'
import AppButton from '../components/ui-v2/AppButton.vue'
import EmptyState from '../components/ui-v2/EmptyState.vue'
import WeekPlan from '../components/plans/WeekPlan.vue'
import { bmiLabel, splitLabel, warningLabel } from '../lib/planOptions'
import { useFitnessStore } from '../stores/fitnessStore'

const router = useRouter()
const store = useFitnessStore()
const result = computed(() => store.recommendationResult)
const activeDay = ref(1)

function recalibrate() {
  void router.push('/')
}

// The sign-up page sends people who are already signed in on to the app.
function saveToAccount() {
  void router.push({ name: 'sign-up', query: { redirectTo: '/app' } })
}
</script>
