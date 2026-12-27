<template>
  <div class="admin-page">
    <header class="page-head">
      <div>
        <h1>Laporan keamanan</h1>
        <p>Latihan yang dilaporkan pengguna sebagai tidak aman. Khusus admin.</p>
      </div>
      <AppButton variant="secondary" :loading="loading" @click="load()">Muat ulang</AppButton>
    </header>

    <SegmentedControl v-model="status" label="Status" :options="STATUS_OPTIONS" />

    <ErrorState
      v-if="error"
      :title="forbidden ? 'Khusus admin' : 'Laporan tidak bisa dimuat'"
      :message="error"
      @retry="load()"
    />
    <p v-else-if="loading && !reports.length" class="muted" role="status">Memuat laporan</p>
    <EmptyState v-else-if="!reports.length" title="Tidak ada laporan dengan status ini" />

    <ul v-else class="report-list">
      <li v-for="report in reports" :key="report.id" class="report">
        <div class="report__head">
          <h2>{{ exerciseName(report.exercise_name || `Latihan ${report.exercise_id}`) }}</h2>
          <Badge :variant="severityVariant(report.severity)">
            {{ SEVERITY_LABELS[report.severity] ?? report.severity }}
          </Badge>
          <time :datetime="report.created_at">{{ formatDate(report.created_at) }}</time>
        </div>
        <p class="report__reason">{{ report.reason }}</p>
        <p v-if="report.resolution_note && isClosed(report)" class="report__note">
          Catatan admin. {{ report.resolution_note }}
        </p>

        <form v-if="!isClosed(report)" class="report__form" @submit.prevent>
          <AppTextarea
            v-model="notes[report.id]"
            label="Catatan admin"
            :rows="2"
            hint="Wajib untuk menyelesaikan atau menolak laporan."
            :error="noteErrors[report.id]"
          />
          <div class="report__actions">
            <AppButton
              v-if="report.status === 'open'"
              size="sm"
              variant="secondary"
              :disabled="Boolean(savingId)"
              @click="update(report, 'triaged')"
            >
              Mulai tinjau
            </AppButton>
            <AppButton
              size="sm"
              :disabled="Boolean(savingId)"
              @click="update(report, 'resolved')"
            >
              Selesaikan
            </AppButton>
            <AppButton
              size="sm"
              variant="ghost"
              :disabled="Boolean(savingId)"
              @click="update(report, 'dismissed')"
            >
              Tolak
            </AppButton>
          </div>
        </form>
      </li>
    </ul>

    <AppButton v-if="nextCursor && !error" variant="secondary" :loading="loading" @click="load(true)">
      Muat lagi
    </AppButton>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { ApiError } from '../../api/client'
import { feedbackService } from '../../api/feedbackService'
import AppButton from '../../components/ui-v2/AppButton.vue'
import AppTextarea from '../../components/ui-v2/AppTextarea.vue'
import Badge from '../../components/ui-v2/Badge.vue'
import EmptyState from '../../components/ui-v2/EmptyState.vue'
import ErrorState from '../../components/ui-v2/ErrorState.vue'
import SegmentedControl from '../../components/ui-v2/SegmentedControl.vue'
import { exerciseName } from '../../lib/planOptions'
import type { SafetyReportOut, SafetyStatus } from '../../types/feedback'

const STATUS_OPTIONS = [
  { value: 'open', label: 'Baru' },
  { value: 'triaged', label: 'Ditinjau' },
  { value: 'resolved', label: 'Selesai' },
  { value: 'dismissed', label: 'Ditolak' },
]
const SEVERITY_LABELS: Record<string, string> = {
  low: 'Rendah',
  medium: 'Sedang',
  high: 'Tinggi',
  critical: 'Kritis',
}

const status = ref('open')
const reports = ref<SafetyReportOut[]>([])
const nextCursor = ref<string | null>(null)
const notes = ref<Record<string, string>>({})
const noteErrors = ref<Record<string, string>>({})
const loading = ref(false)
const savingId = ref('')
const error = ref('')
const forbidden = ref(false)
let latestLoad = 0

function isClosed(report: SafetyReportOut): boolean {
  return report.status === 'resolved' || report.status === 'dismissed'
}

function severityVariant(severity: string): 'danger' | 'warning' | 'neutral' {
  if (severity === 'critical' || severity === 'high') return 'danger'
  return severity === 'medium' ? 'warning' : 'neutral'
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(
    new Date(value),
  )
}

async function load(more = false) {
  const current = ++latestLoad
  loading.value = true
  error.value = ''
  try {
    const page = await feedbackService.listSafetyReports(
      status.value as SafetyStatus,
      more ? nextCursor.value : null,
    )
    if (current !== latestLoad) return // a newer filter won
    reports.value = more ? [...reports.value, ...page.items] : page.items
    nextCursor.value = page.next_cursor ?? null
    for (const report of page.items) notes.value[report.id] ??= report.resolution_note ?? ''
  } catch (cause) {
    if (current !== latestLoad) return
    forbidden.value = cause instanceof ApiError && cause.status === 403
    error.value = forbidden.value
      ? 'Akun ini tidak punya akses admin.'
      : cause instanceof ApiError
        ? cause.message
        : 'Gagal memuat laporan.'
  } finally {
    if (current === latestLoad) loading.value = false
  }
}

async function update(report: SafetyReportOut, target: SafetyStatus) {
  const note = (notes.value[report.id] ?? '').trim()
  noteErrors.value[report.id] = ''
  if (target !== 'triaged' && !note) {
    noteErrors.value[report.id] = 'Tulis alasan singkat dulu.'
    return
  }
  savingId.value = report.id
  try {
    await feedbackService.updateSafetyReport(report.id, {
      status: target,
      ...(note ? { resolution_note: note } : {}),
    })
    reports.value = reports.value.filter((item) => item.id !== report.id)
  } catch (cause) {
    noteErrors.value[report.id] =
      cause instanceof ApiError ? cause.message : 'Gagal menyimpan. Coba lagi.'
  } finally {
    savingId.value = ''
  }
}

watch(status, () => {
  reports.value = []
  nextCursor.value = null
  void load()
})
onMounted(() => void load())
</script>

<style scoped>
.admin-page {
  display: grid;
  gap: var(--space-5);
  justify-items: start;
}

.admin-page > * {
  min-width: 0;
  max-width: 100%;
}

.page-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-4);
  width: 100%;
}

.page-head h1 {
  margin: 0;
  font-size: var(--text-h1);
  line-height: var(--leading-tight);
}

.page-head p {
  margin: 10px 0 0;
  color: var(--color-muted);
}

.report-list {
  width: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
}

.report {
  display: grid;
  gap: 12px;
  padding: 20px 0;
  border-bottom: 1px solid var(--color-line);
}

.report__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
}

.report__head h2 {
  margin: 0;
  font-size: var(--text-h3);
}

.report__head time {
  color: var(--color-muted);
  font-variant-numeric: tabular-nums;
  font-size: var(--text-label);
}

.report__reason,
.report__note {
  max-width: 70ch;
  margin: 0;
  line-height: 1.5;
  overflow-wrap: anywhere;
  white-space: pre-line;
}

.report__note,
.muted {
  color: var(--color-muted);
}

.report__form {
  display: grid;
  gap: 12px;
  max-width: 640px;
}

.report__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
</style>
