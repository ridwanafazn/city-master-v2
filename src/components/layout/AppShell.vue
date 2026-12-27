<template>
  <div class="ui-v2-scope app-shell" :class="{ 'in-session': inSession }">
    <header class="app-top">
      <RouterLink to="/app" class="brand">JYMZ</RouterLink>
      <nav class="app-nav" aria-label="Navigasi utama">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="app-nav__item"
          :class="{ 'is-active': isActive(item) }"
          :aria-current="isActive(item) ? 'page' : undefined"
          @mouseenter="prefetchRoute(item.to)"
          @focus="prefetchRoute(item.to)"
          @touchstart.passive="prefetchRoute(item.to)"
        >
          <component
            :is="item.icon"
            :size="28"
            aria-hidden="true"
          />
          <span>{{ item.label }}</span>
        </RouterLink>
      </nav>
      <RouterLink
        to="/app/account"
        class="app-account"
        :aria-label="`Akun ${auth.displayName}`"
        @mouseenter="prefetchRoute('/app/account')"
        @focus="prefetchRoute('/app/account')"
      >
        <IconSettings :size="26" aria-hidden="true" />
      </RouterLink>
    </header>

    <div v-if="wake.visible.value" class="app-wake">
      <ServerWakeBanner
        :state="wake.state.value"
        :elapsed-seconds="wake.elapsed.value"
        :can-retry="wake.canRetry.value"
        @retry="wake.retry"
      />
    </div>

    <main class="app-main">
      <RouterView v-slot="{ Component }">
        <Transition name="page" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, type Component } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { IconBarbell, IconCalendar, IconChart, IconSettings, IconHome, IconPerson } from '../../lib/icons'
import ServerWakeBanner from '../ui-v2/ServerWakeBanner.vue'
import { useServerWake } from '../../lib/useServerWake'
import { useAuthStore } from '../../stores/authStore'

interface NavItem {
  to: string
  label: string
  icon: Component
  exact?: boolean
}

const auth = useAuthStore()
const route = useRoute()
const wake = useServerWake()

onMounted(() => {
  if (!auth.me) void auth.loadMe()
})

const navItems: NavItem[] = [
  { to: '/app', label: 'Hari ini', icon: IconHome, exact: true },
  { to: '/app/plans', label: 'Program', icon: IconCalendar },
  { to: '/app/workouts', label: 'Sesi', icon: IconBarbell },
  { to: '/app/progress', label: 'Progres', icon: IconChart },
  { to: '/app/profile', label: 'Profil', icon: IconPerson },
]

/**
 * Intent-based prefetch: warm the route chunk on hover/focus/touch before the
 * click lands. The router still owns the actual navigation.
 */
const routeChunks: Record<string, () => Promise<unknown>> = {
  '/app/plans': () => import('../../views/app/PlanListView.vue'),
  '/app/plans/new': () => import('../../views/app/PlanCreateView.vue'),
  '/app/workouts': () => import('../../views/app/WorkoutHistoryView.vue'),
  '/app/progress': () => import('../../views/app/ProgressView.vue'),
  '/app/profile': () => import('../../views/app/ProfileSettingsView.vue'),
  '/app/account': () => import('../../views/app/AccountView.vue'),
}
const prefetched = new Set<string>()

function prefetchRoute(path: string) {
  if (prefetched.has(path)) return
  const loader = routeChunks[path]
  if (!loader) return
  prefetched.add(path)
  void loader().catch(() => {
    // A failed prefetch is harmless; the router will retry on navigation.
  })
}

function isActive(item: NavItem): boolean {
  if (item.exact) return route.path === item.to
  return route.path === item.to || route.path.startsWith(`${item.to}/`)
}

// A session fills a phone screen, so the bars step aside for it there.
const inSession = computed(() => route.path.startsWith('/app/workouts/'))
</script>

<style scoped>
.app-shell {
  min-height: 100dvh;
}

.app-top {
  display: flex;
  align-items: center;
  gap: 8px;
  max-width: var(--content-max);
  margin: 0 auto;
  padding: 14px var(--gutter-desktop);
}

.app-nav {
  display: flex;
  gap: 4px;
  margin-left: auto;
}

.app-nav__item {
  display: flex;
  min-height: 48px;
  align-items: center;
  gap: 8px;
  padding: 0 14px;
  border-radius: var(--radius-control);
  color: var(--color-ink);
  font-weight: 500;
  text-decoration: none;
  transition: background-color var(--motion-fast) var(--ease-exit);
}

.app-nav__item:hover,
.app-account:hover {
  background: var(--color-surface);
}

.app-nav__item.is-active {
  color: var(--color-signal-strong);
  font-weight: 600;
}

.app-account {
  display: grid;
  width: 48px;
  height: 48px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: var(--radius-control);
  color: var(--color-ink);
}

.app-wake,
.app-main {
  max-width: var(--content-max);
  margin: 0 auto;
  padding: 0 var(--gutter-desktop);
}

.app-main {
  padding-top: 20px;
  padding-bottom: 80px;
}

@media (max-width: 1023px) {
  .app-top {
    justify-content: space-between;
    padding: 10px var(--gutter-mobile);
  }

  .app-nav {
    position: fixed;
    right: 0;
    bottom: 0;
    left: 0;
    z-index: var(--z-header);
    justify-content: space-around;
    gap: 0;
    padding: 8px 8px calc(8px + env(safe-area-inset-bottom, 0px));
    background: var(--color-surface);
    box-shadow: var(--shadow-mid);
  }

  .app-nav__item {
    position: relative;
    width: 60px;
    min-height: 52px;
    justify-content: center;
    padding: 0;
  }

  .app-nav__item.is-active {
    background: var(--color-ink);
    color: var(--color-on-ink);
  }

  /* Icons only on small screens. The name stays for screen readers. */
  .app-nav__item span {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  .app-wake {
    padding: 0 var(--gutter-mobile) 12px;
  }

  .app-main {
    padding: 8px var(--gutter-mobile) 112px;
  }
}

@media (max-width: 767px) {
  .in-session .app-top {
    display: none;
  }

  .in-session .app-main {
    padding-top: 0;
    padding-bottom: 48px;
  }
}
</style>
