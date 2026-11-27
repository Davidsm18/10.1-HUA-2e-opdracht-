<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import HeaderNav from '@/components/layout/HeaderNav.vue'
import SiteFooter from '@/components/layout/SiteFooter.vue'
import { useLangStore } from '@/stores/lang'
import { useUiStore } from '@/stores/ui'

const route = useRoute()
const lang = useLangStore()
const ui = useUiStore()
const isCmsRoute = computed(() => route.path.startsWith('/cms'))
</script>

<template>
  <template v-if="isCmsRoute">
    <RouterView />
  </template>
  <template v-else>
    <a class="skiplink" href="#vaartocht">{{ lang.t('header.skip') }}</a>
    <HeaderNav />
    <main id="inhoud" class="hoofdinhoud" :class="{ 'is-kiosk': ui.kiosk }">
      <RouterView />
    </main>
    <SiteFooter v-if="!ui.kiosk" />
  </template>
</template>
