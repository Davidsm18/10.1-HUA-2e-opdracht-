<script setup>
// 'Mini-map' onder de film: de hele vaart als lijn met haltes (bruggen en plekken).
// De boot laat zien waar je bent. Tik op een halte om erheen te varen, of sleep over de lijn.
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useSpelerStore } from '@/stores/speler'
import { useContentStore } from '@/stores/content'
import { useLangStore } from '@/stores/lang'
import { useGeluid } from '@/composables/useGeluid'
import { tekst, mmss } from '@/composables/useBeeld'

const props = defineProps({ punt: { type: Object, default: null } })

const speler = useSpelerStore()
const content = useContentStore()
const lang = useLangStore()
const geluid = useGeluid()

const spoorEl = ref(null)
const sleep = ref(null)
const breedte = ref(0)
const letter = ref(16)
let waarnemer = null

const duur = computed(() => speler.duur || content.instellingen.ijkpunten?.at(-1)?.t || 183)
const fractie = (t) => Math.max(0, Math.min(1, t / duur.value))
const pct = (t) => `${fractie(t) * 100}%`

const haltes = computed(() => content.opTijd)

function korteNaam(p) {
  if (p.type === 'start') return lang.t('app.start')
  return tekst(p.titel, lang.current)
    .replace(/^(De|The)\s+/i, '')
    .replace(/\s+en het stadhuis$|\s+and the city hall$/i, '')
}

// Namen onder de lijn: alleen bij bruggen en de start. Raken twee namen elkaar, dan gaat de
// tweede naar een tweede regel; past hij daar ook niet, dan blijft alleen het rondje over.
const meetContext = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null
function tekstBreedte(t) {
  if (!meetContext) return t.length * letter.value * 0.55
  meetContext.font = `700 ${letter.value * 0.78}px Helvetica, Arial, sans-serif`
  return meetContext.measureText(t).width
}

const labelRij = computed(() => {
  const rijen = [-Infinity, -Infinity]
  const uit = {}
  if (!breedte.value) return uit
  for (const p of haltes.value) {
    if (p.type === 'plek') continue
    const w = tekstBreedte(korteNaam(p)) + 10
    const x = fractie(p.tAankomst) * breedte.value
    const links = p.type === 'start' ? x - w * 0.12 : x - w / 2
    const rij = rijen.findIndex((rechts) => links > rechts + 6)
    uit[p.id] = rij
    if (rij >= 0) rijen[rij] = links + w
  }
  return uit
})
const heeftTweedeRij = computed(() => Object.values(labelRij.value).includes(1))
const isSmal = computed(() => breedte.value > 0 && breedte.value < 520)

onMounted(() => {
  waarnemer = new ResizeObserver(([e]) => {
    breedte.value = e.contentRect.width
    letter.value = parseFloat(getComputedStyle(spoorEl.value).fontSize) || 16
  })
  waarnemer.observe(spoorEl.value)
})
onBeforeUnmount(() => waarnemer?.disconnect())

function naar(p) {
  geluid.ontgrendel()
  geluid.woesj(p.tSpring > speler.tijd, 1)
  speler.vaarNaar(p.tSpring)
}

function tijdBij(clientX) {
  const r = spoorEl.value.getBoundingClientRect()
  return ((clientX - r.left) / r.width) * duur.value
}

function drukIn(e) {
  if (e.button !== undefined && e.button !== 0) return
  spoorEl.value.setPointerCapture?.(e.pointerId)
  geluid.ontgrendel()
  sleep.value = { wasSpelend: speler.speelt }
  speler.pauzeer()
  speler.zoek(tijdBij(e.clientX))
}

function beweeg(e) {
  if (!sleep.value) return
  speler.zoek(tijdBij(e.clientX))
}

function laatLos() {
  if (!sleep.value) return
  const { wasSpelend } = sleep.value
  sleep.value = null
  if (wasSpelend) speler.speel()
}

function toets(e) {
  const stappen = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 20, PageDown: -20 }
  if (e.key in stappen) {
    e.preventDefault()
    speler.zoek(speler.tijd + stappen[e.key])
  } else if (e.key === 'Home') {
    e.preventDefault()
    speler.zoek(0)
  } else if (e.key === 'End') {
    e.preventDefault()
    speler.zoek(duur.value)
  }
}
</script>

<template>
  <div class="routebalk" :class="{ 'heeft-tweede-rij': heeftTweedeRij, 'is-smal': isSmal }">
    <div class="routebalk__tijden" aria-hidden="true">
      <span>{{ mmss(speler.tijd) }}</span>
      <span>{{ mmss(duur) }}</span>
    </div>

    <div
      ref="spoorEl"
      class="routebalk__spoor"
      role="slider"
      tabindex="0"
      :aria-label="lang.t('route.label')"
      aria-valuemin="0"
      :aria-valuemax="Math.round(duur)"
      :aria-valuenow="Math.round(speler.tijd)"
      :aria-valuetext="`${mmss(speler.tijd)} – ${punt ? punt.code + ' ' + tekst(punt.titel, lang.current) : ''}`"
      @pointerdown="drukIn"
      @pointermove="beweeg"
      @pointerup="laatLos"
      @pointercancel="laatLos"
      @keydown="toets"
    >
      <div class="routebalk__water"></div>
      <div class="routebalk__gevaren" :style="{ width: pct(speler.tijd) }"></div>
      <div class="routebalk__boot" :style="{ left: pct(speler.tijd) }" aria-hidden="true">
        <svg viewBox="0 0 40 24" aria-hidden="true">
          <path d="M3 13h34l-5 7H8z" fill="#d72f19" stroke="#fff" stroke-width="2" stroke-linejoin="round" />
          <rect x="15" y="6" width="10" height="7" rx="1.5" fill="#fff" stroke="#d72f19" stroke-width="1.6" />
        </svg>
      </div>
    </div>

    <ol class="routebalk__haltes" :aria-label="lang.t('route.label')">
      <li
        v-for="p in haltes"
        :key="p.id"
        class="halte"
        :class="[
          `halte--${p.type}`,
          { 'is-actief': p.id === punt?.id, 'is-gepasseerd': p.tAankomst <= speler.tijd + 0.2 },
        ]"
        :style="{ left: pct(p.tAankomst) }"
      >
        <button type="button" class="halte__knop" :aria-label="`${lang.t('app.vaarNaar')} ${p.code} – ${tekst(p.titel, lang.current)}`" @click="naar(p)">
          <span class="halte__code">{{ p.code }}</span>
        </button>
        <span
          v-if="p.type !== 'plek' && labelRij[p.id] >= 0"
          class="halte__naam"
          :class="{ 'halte__naam--rij2': labelRij[p.id] === 1 }"
          aria-hidden="true"
        >{{ korteNaam(p) }}</span>
      </li>
    </ol>
  </div>
</template>
