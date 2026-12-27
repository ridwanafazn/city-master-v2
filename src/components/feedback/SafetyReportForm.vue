<template>
  <section class="block feedback-form" aria-labelledby="safety-title">
    <h3 id="safety-title">Laporkan latihan tidak aman</h3>

    <AppSelect v-model="selectedId" label="Latihan" :options="exerciseOptions" />
    <AppSelect v-model="severity" label="Tingkat bahaya" :options="severityOptions" />
    <AppTextarea
      v-model="reason"
      label="Alasan"
      :rows="3"
      maxlength="2000"
      placeholder="Jelaskan gerakan atau nyeri yang tidak aman."
      hint="Minimal 5 karakter, maksimal 2.000."
    />

    <p v-if="feedbackStore.error" class="note note--error" role="alert">
      {{ feedbackStore.error }}
    </p>
    <p v-else-if="sent" class="note note--ok" role="status">
      Laporan terkirim. Kami akan meninjaunya.
    </p>

    <div class="feedback-actions">
      <AppButton
        variant="danger"
        :disabled="reason.length < 5 || !selected"
        :loading="feedbackStore.submitting"
        @click="submit"
      >
        Kirim laporan
      </AppButton>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import AppButton from '../ui-v2/AppButton.vue'
import AppSelect from '../ui-v2/AppSelect.vue'
import AppTextarea from '../ui-v2/AppTextarea.vue'
import { useFeedbackStore } from '../../stores/feedbackStore'
import type { UiOption } from '../ui-v2'
import type { SafetyExercise, SafetySeverity } from '../../types/feedback'

const props = defineProps<{
  planId?: string | null
  workoutId?: string | null
  exercises: SafetyExercise[]
}>()

const feedbackStore = useFeedbackStore()
const selectedId = ref(props.exercises[0]?.id ?? '')
const severity = ref<SafetySeverity>('medium')
const reason = ref('')
const sent = ref(false)

const exerciseOptions = computed<UiOption[]>(() =>
  props.exercises.map((exercise) => ({ value: exercise.id, label: exercise.label })),
)
const severityOptions: UiOption[] = [
  { value: 'low', label: 'Rendah' },
  { value: 'medium', label: 'Sedang' },
  { value: 'high', label: 'Tinggi' },
  { value: 'critical', label: 'Kritis' },
]
const selected = computed(
  () => props.exercises.find((item) => item.id === selectedId.value) ?? null,
)

watch(
  () => props.exercises,
  (items) => {
    if (!items.some((item) => item.id === selectedId.value)) {
      selectedId.value = items[0]?.id ?? ''
    }
  },
  { deep: true },
)

async function submit() {
  if (!selected.value) return
  sent.value = false
  const ok = await feedbackStore.submitSafetyReport({
    plan_id: props.planId ?? undefined,
    workout_session_id: props.workoutId ?? undefined,
    plan_exercise_id: selected.value.planExerciseId,
    exercise_id: selected.value.exerciseId,
    reason: reason.value,
    severity: severity.value,
  })
  if (ok) {
    sent.value = true
    reason.value = ''
  }
}
</script>

<style scoped>
.feedback-form {
  display: grid;
  align-content: start;
  gap: 16px;
}

.feedback-form h3 {
  margin: 0;
}
</style>
