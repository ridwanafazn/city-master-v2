<template>
  <div class="ui-v2-scope auth">
    <section class="auth__stage tone-1">
      <RouterLink to="/" class="brand auth__brand">JYMZ</RouterLink>
      <div class="auth__copy">
        <h1>{{ title }}</h1>
        <p v-if="description">{{ description }}</p>
      </div>
      <ExerciseFigure eager :fallback="false" :src="SIGN_IN_FIGURE" class="auth__figure" />
    </section>

    <main class="auth__form">
      <slot />
      <RouterLink to="/" class="text-link">Kembali ke beranda</RouterLink>
    </main>
  </div>
</template>

<script setup lang="ts">
import ExerciseFigure from '../plans/ExerciseFigure.vue'
import { SIGN_IN_FIGURE } from '../../lib/figures'

withDefaults(
  defineProps<{
    title: string
    description?: string
  }>(),
  {
    description: '',
  },
)
</script>

<style scoped>
.auth {
  display: grid;
  min-height: 100dvh;
  grid-template-columns: minmax(0, 1.25fr) minmax(380px, 1fr);
  gap: 16px;
  padding: 16px;
}

.auth__stage {
  position: relative;
  overflow: hidden;
  padding: 24px 40px;
  border-radius: var(--radius-card);
  background: var(--tone);
  color: var(--on-tone);
  box-shadow: var(--shadow-mid);
}

.auth__copy {
  position: relative;
  z-index: 1;
  margin-top: 24px;
}

.auth__copy h1 {
  max-width: 9ch;
  margin: 0;
  font-size: var(--text-display);
  line-height: 0.9;
}

.auth__copy p {
  max-width: 30ch;
  margin: 18px 0 0;
  font-size: var(--text-body-lg);
  font-weight: 500;
}

.auth__figure {
  position: absolute;
  right: 32px;
  bottom: 24px;
  width: 56%;
  height: 52%;
}

.auth__form {
  align-self: center;
  width: 100%;
  max-width: 440px;
  margin: 0 auto;
  padding: 32px 16px;
}

.auth__form > .text-link {
  margin-top: 8px;
}

@media (max-width: 900px) {
  .auth {
    grid-template-columns: minmax(0, 1fr);
    align-content: start;
    gap: 0;
    padding: 0;
  }

  .auth__stage {
    min-height: 268px;
    padding: 10px 20px 24px;
    border-radius: 0;
  }

  .auth__copy {
    max-width: 62%;
    margin-top: 10px;
  }

  .auth__copy p {
    margin-top: 10px;
    font-size: var(--text-body);
    line-height: 1.35;
  }

  .auth__figure {
    right: 12px;
    bottom: 12px;
    width: 38%;
    height: 72%;
  }

  .auth__form {
    padding: 28px var(--gutter-mobile) 40px;
  }
}
</style>
