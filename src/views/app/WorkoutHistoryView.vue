<template>
  <div class="page">
    <header class="page-head">
      <h1>Riwayat sesi</h1>
      <div class="page-actions">
        <AppButton @click="router.push('/app/plans')">
          Pilih program
          <IconArrowRight :size="20" aria-hidden="true" />
        </AppButton>
      </div>
    </header>

    <ErrorState
      v-if="workoutStore.error && !workoutStore.workouts.length"
      title="Riwayat tidak bisa dimuat"
      :message="workoutStore.error"
      @retry="reload"
    />
    <p v-else-if="workoutStore.error" class="note note--error" role="alert">{{ workoutStore.error }}</p>
    <p v-if="workoutStore.notice" class="note note--ok" role="status">{{ workoutStore.notice }}</p>

    <div v-if="workoutStore.pendingCount" class="note note--warn pending" role="status">
      <div>
        <strong>{{ workoutStore.pendingCount }} perubahan belum terkirim</strong>
        <p>Set tetap tersimpan di perangkat ini.</p>
      </div>
      <AppButton size="sm" :loading="workoutStore.syncing" @click="sync">Kirim sekarang</AppButton>
    </div>

    <div v-if="workoutStore.loadingList && !workoutStore.workouts.length" aria-busy="true">
      <Skeleton :lines="4" height="60px" />
    </div>

    <EmptyState
      v-else-if="!workoutStore.workouts.length && !workoutStore.error"
      title="Belum ada sesi"
      description="Buka program, lalu mulai sesi pertama."
    >
      <template #icon><IconBarbell :size="40" /></template>
      <template #action>
        <AppButton @click="router.push('/app/plans')">Buka program</AppButton>
      </template>
    </EmptyState>

    <template v-else>
      <section v-if="activeWorkouts.length" aria-labelledby="active-title">
        <div class="section-head"><h2 id="active-title">Sesi aktif</h2></div>
        <div class="active">
          <DayPanel
            v-for="workout in activeWorkouts"
            :key="workout.id"
            :day="workout.day_number"
            :title="focusLabel(workout.focus)"
            :meta="`Lanjutkan sesi, ${workout.total_sets} set tercatat`"
            :to="`/app/workouts/${workout.id}`"
          />
        </div>
      </section>

      <section aria-labelledby="completed-title">
        <div class="section-head"><h2 id="completed-title">Sesi selesai</h2></div>
        <p v-if="!completedWorkouts.length" class="hint">Belum ada sesi yang selesai.</p>
        <div class="done">
          <SessionRow v-for="workout in completedWorkouts" :key="workout.id" :workout="workout" />
        </div>
      </section>

      <AppButton
        v-if="workoutStore.nextCursor"
        variant="secondary"
        class="more"
        :loading="workoutStore.loadingList"
        @click="loadMore"
      >
        Muat lagi
      </AppButton>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { IconArrowRight, IconBarbell } from '../../lib/icons'
import AppButton from '../../components/ui-v2/AppButton.vue'
import DayPanel from '../../components/plans/DayPanel.vue'
import SessionRow from '../../components/progress/SessionRow.vue'
import EmptyState from '../../components/ui-v2/EmptyState.vue'
import ErrorState from '../../components/ui-v2/ErrorState.vue'
import Skeleton from '../../components/ui-v2/Skeleton.vue'
import { focusLabel } from '../../lib/planOptions'
import { useWorkoutStore } from '../../stores/workoutStore'

const workoutStore = useWorkoutStore()
const router = useRouter()

const activeWorkouts = computed(() =>
  workoutStore.workouts.filter((workout) => workout.status === 'in_progress'),
)
const completedWorkouts = computed(() =>
  workoutStore.workouts.filter((workout) => workout.status === 'completed'),
)

async function sync() {
  await workoutStore.syncPending()
  await workoutStore.list(true)
}

async function reload() {
  await workoutStore.list(true)
}

function loadMore() {
  void workoutStore.list(false)
}

onMounted(async () => {
  workoutStore.refreshPending()
  await workoutStore.list(true)
  if (workoutStore.pendingCount) {
    await sync()
  }
})
</script>

<style scoped>
.pending {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 24px;
}

.active {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr));
  gap: 12px;
}

.done {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 380px), 1fr));
  gap: 4px 48px;
}

.more {
  justify-self: start;
}
</style>
