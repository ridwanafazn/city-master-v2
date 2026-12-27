<template>
  <div class="feedback-page">
    <header class="page-head">
      <h1>Riwayat masukan</h1>
      <p>Masukan yang Anda kirim tentang program dan sesi latihan.</p>
    </header>

    <ErrorState
      v-if="error"
      title="Riwayat tidak bisa dimuat"
      :message="error"
      @retry="load()"
    />
    <p v-else-if="loading && !items.length" class="muted" role="status">Memuat riwayat</p>
    <EmptyState
      v-else-if="!items.length"
      title="Belum ada masukan"
      description="Buka sebuah program atau sesi, lalu kirim masukan dari sana."
    />

    <ul v-else class="feedback-list">
      <li v-for="item in items" :key="item.id">
        <div class="feedback-list__head">
          <time :datetime="item.created_at">{{ formatDate(item.created_at) }}</time>
          <RouterLink v-if="item.workout_session_id" :to="`/app/workouts/${item.workout_session_id}`">
            Buka sesi
          </RouterLink>
          <RouterLink v-else-if="item.plan_id" :to="`/app/plans/${item.plan_id}`">
            Buka program
          </RouterLink>
        </div>
        <p v-if="item.comment" class="feedback-list__comment">{{ item.comment }}</p>
        <ul class="feedback-list__facts">
          <li v-if="item.rating">Nilai {{ item.rating }} dari 5</li>
          <li v-if="item.difficulty">{{ DIFFICULTY_LABELS[item.difficulty] ?? item.difficulty }}</li>
          <li v-if="item.pain">{{ item.pain_area ? `Nyeri di ${item.pain_area}` : 'Ada nyeri' }}</li>
        </ul>
      </li>
    </ul>

    <AppButton v-if="nextCursor" variant="secondary" :loading="loading" @click="load(nextCursor)">
      Muat lagi
    </AppButton>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import AppButton from '../../components/ui-v2/AppButton.vue'
import EmptyState from '../../components/ui-v2/EmptyState.vue'
import ErrorState from '../../components/ui-v2/ErrorState.vue'
import { toApiError } from '../../api/client'
import { feedbackService } from '../../api/feedbackService'
import type { FeedbackOut } from '../../types/feedback'

const DIFFICULTY_LABELS: Record<string, string> = {
  too_easy: 'Terlalu mudah',
  just_right: 'Pas',
  too_hard: 'Terlalu berat',
}

const items = ref<FeedbackOut[]>([])
const nextCursor = ref<string | null>(null)
const loading = ref(false)
const error = ref('')

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'long' }).format(new Date(value))
}

async function load(cursor: string | null = null) {
  loading.value = true
  error.value = ''
  try {
    const page = await feedbackService.listFeedback(cursor)
    items.value = cursor ? [...items.value, ...page.items] : page.items
    nextCursor.value = page.next_cursor ?? null
  } catch (cause) {
    error.value = toApiError(cause).message
  } finally {
    loading.value = false
  }
}

onMounted(() => void load())
</script>

<style scoped>
.feedback-page {
  display: grid;
  justify-items: start;
  gap: 24px;
}

.page-head h1 {
  margin: 0;
  font-size: var(--text-h1);
}

.page-head p,
.muted {
  margin: 8px 0 0;
  color: var(--color-muted);
}

.feedback-list,
.feedback-list__facts {
  margin: 0;
  padding: 0;
  list-style: none;
}

.feedback-list {
  width: 100%;
  max-width: 720px;
}

.feedback-list > li {
  display: grid;
  gap: 8px;
  padding: 16px 0;
  border-top: 1px solid var(--color-line);
}

.feedback-list__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.feedback-list__head time,
.feedback-list__facts {
  color: var(--color-muted);
  font-size: var(--text-small);
}

.feedback-list__head a {
  display: inline-flex;
  align-items: center;
  min-height: var(--touch-target);
  color: var(--color-signal-strong);
  font-weight: 600;
}

.feedback-list__comment {
  margin: 0;
  overflow-wrap: anywhere;
}

.feedback-list__facts {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 20px;
}
</style>
