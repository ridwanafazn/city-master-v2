<template>
  <div class="page debug">
    <header class="page-head">
      <div>
        <h1>Koneksi server</h1>
        <p>Status teknis untuk memeriksa masalah.</p>
      </div>
      <AppButton variant="secondary" :loading="loading" @click="check">
        Periksa ulang
      </AppButton>
    </header>

    <dl class="facts">
      <div><dt>API base URL</dt><dd>{{ appStore.apiBaseUrl }}</dd></div>
      <div><dt>Health</dt><dd>{{ appStore.health?.status ?? '—' }}</dd></div>
      <div><dt>Ready</dt><dd>{{ appStore.ready?.status ?? '—' }}</dd></div>
      <div><dt>Database</dt><dd>{{ appStore.databaseLabel }}</dd></div>
      <div><dt>Redis</dt><dd>{{ appStore.redisLabel }}</dd></div>
      <div><dt>Rate limit</dt><dd>{{ appStore.rateLimitLabel }}</dd></div>
      <div><dt>Dataset</dt><dd>{{ appStore.datasetLabel }}</dd></div>
      <div><dt>Environment</dt><dd>{{ appStore.health?.environment ?? '—' }}</dd></div>
      <div><dt>Last check</dt><dd>{{ appStore.lastCheckedAt ?? '—' }}</dd></div>
    </dl>

    <div v-if="appStore.error" class="note note--error" role="alert">
      <strong>{{ appStore.errorCode || 'backend_error' }}</strong>
      <p>{{ appStore.error }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import AppButton from '../../components/ui-v2/AppButton.vue'
import { useAppStore } from '../../stores/appStore'

const appStore = useAppStore()
const loading = ref(false)

async function check() {
  loading.value = true
  try {
    await appStore.checkBackend()
  } finally {
    loading.value = false
  }
}

onMounted(check)
</script>

<style scoped>
.debug {
  max-width: 820px;
}
</style>
