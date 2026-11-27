<script setup>
// De film is de basis van de applicatie. Bediening met de vinger: tikken = afspelen/pauzeren,
// slepen = vooruit of terug varen, pijlen aan de zijkant = naar de vorige/volgende plek.
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useSpelerStore } from '@/stores/speler'
import { useContentStore } from '@/stores/content'
import { useLangStore } from '@/stores/lang'
import { useUiStore } from '@/stores/ui'
import { useGeluid } from '@/composables/useGeluid'
import { tekst, mmss } from '@/composables/useBeeld'

const props = defineProps({ punt: { type: Object, default: null } })

const speler = useSpelerStore()
const content = useContentStore()
const lang = useLangStore()
const ui = useUiStore()
const geluid = useGeluid()

const videoEl = ref(null)
const vlakEl = ref(null)
const sleep = ref(null)

const bron = computed(() => content.instellingen.videoUrl)

const vorigePunt = computed(() => {
  const lijst = content.opTijd.filter((p) => p.tSpring < speler.tijd - 2)
  return lijst[lijst.length - 1] || null
})
const volgendePunt = computed(() => content.opTijd.find((p) => p.tSpring > speler.tijd + 0.5) || null)

const titelNu = computed(() => (props.punt ? tekst(props.punt.titel, lang.current) : ''))

onMounted(() => {
  speler.koppel(videoEl.value)
  speler.status = 'laden'
})

onBeforeUnmount(() => {
  const v = videoEl.value
  speler.ontkoppel()
  if (v) {
    v.pause()
    v.removeAttribute('src')
    v.load()
  }
})

watch(bron, () => {
  speler.status = 'laden'
})

// ---- video-gebeurtenissen (via e.target: het element kan al ontkoppeld zijn) ----
function opMetadata(e) {
  if (speler.video !== e.target) return
  speler.duur = e.target.duration || 0
  speler.status = 'klaar'
}
function opPlay() {
  speler.speelt = true
  speler.startLus()
}
function opPause() {
  speler.speelt = false
  speler.stopLus()
}
function opTijd(e) {
  if (speler.video !== e.target) return
  if (!speler.speelt && !speler.vaart) speler.tijd = e.target.currentTime
}
function opEinde() {
  speler.isEinde = true
}
function opFout() {
  speler.status = 'fout'
}

// ---- bediening ----
function naar(p) {
  if (!p) return
  geluid.ontgrendel()
  geluid.woesj(p.tSpring > speler.tijd, 1)
  ui.aankondiging = `${lang.t('app.vaartNaar')}: ${p.code} – ${tekst(p.titel, lang.current)}`
  speler.vaarNaar(p.tSpring)
}

function wissel() {
  geluid.ontgrendel()
  speler.wissel()
}

function opnieuw() {
  geluid.ontgrendel()
  speler.zoek(0)
  speler.speel()
}

function drukIn(e) {
  if (e.button !== undefined && e.button !== 0) return
  if (e.target.closest('button')) return
  vlakEl.value.setPointerCapture?.(e.pointerId)
  sleep.value = {
    x: e.clientX,
    t: speler.tijd,
    wasSpelend: speler.speelt,
    bewogen: false,
    breedte: vlakEl.value.clientWidth || 800,
    delta: 0,
  }
}

function beweeg(e) {
  const s = sleep.value
  if (!s) return
  const dx = e.clientX - s.x
  if (!s.bewogen && Math.abs(dx) < 10) return
  if (!s.bewogen) {
    s.bewogen = true
    speler.pauzeer()
    geluid.ontgrendel()
  }
  // Over de hele breedte slepen = 45 seconden varen.
  const nieuw = Math.max(0, Math.min(speler.duur || 0, s.t + (dx / s.breedte) * 45))
  s.delta = nieuw - s.t
  speler.zoek(nieuw)
}

function laatLos() {
  const s = sleep.value
  sleep.value = null
  if (!s) return
  if (!s.bewogen) {
    wissel()
  } else if (s.wasSpelend) {
    speler.speel()
  }
}

function toets(e) {
  if (e.key === ' ' || e.key === 'k') {
    e.preventDefault()
    wissel()
  } else if (e.key === 'ArrowRight') {
    e.preventDefault()
    speler.zoek(speler.tijd + 5)
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault()
    speler.zoek(speler.tijd - 5)
  }
}
</script>

<template>
  <div class="film" :class="{ 'is-slepen': sleep?.bewogen, 'is-pauze': !speler.speelt }">
    <div
      ref="vlakEl"
      class="film__vlak"
      role="group"
      tabindex="0"
      :aria-label="`${lang.t('video.filmLabel')}. ${lang.t('video.sleep')}.`"
      @pointerdown="drukIn"
      @pointermove="beweeg"
      @pointerup="laatLos"
      @pointercancel="laatLos"
      @keydown="toets"
      @contextmenu.prevent
    >
      <video
        ref="videoEl"
        class="film__video"
        :src="bron"
        muted
        playsinline
        preload="auto"
        disablepictureinpicture
        controlslist="nodownload noplaybackrate noremoteplayback"
        aria-hidden="true"
        @loadedmetadata="opMetadata"
        @play="opPlay"
        @pause="opPause"
        @timeupdate="opTijd"
        @seeked="opTijd"
        @ended="opEinde"
        @error="opFout"
        @waiting="speler.buffert = true"
        @playing="speler.buffert = false"
        @canplay="speler.buffert = false"
      ></video>

      <div class="film__kader" aria-hidden="true"></div>

      <div class="film__chips">
        <span class="film__jaar">1929</span>
        <span v-if="punt" class="film__nu">
          <span class="film__nu-code" :class="`is-${punt.type}`">{{ punt.code }}</span>
          <span class="film__nu-titel">{{ titelNu }}</span>
        </span>
      </div>

      <p class="film__bron">{{ lang.t('video.bron') }}</p>

      <button
        v-if="vorigePunt"
        type="button"
        class="film__pijl film__pijl--links"
        :aria-label="`${lang.t('app.vorige')}: ${vorigePunt.code} – ${tekst(vorigePunt.titel, lang.current)}`"
        @click="naar(vorigePunt)"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8" /></svg>
        <span class="film__pijl-label">{{ vorigePunt.code }}</span>
      </button>
      <button
        v-if="volgendePunt"
        type="button"
        class="film__pijl film__pijl--rechts"
        :aria-label="`${lang.t('app.volgende')}: ${volgendePunt.code} – ${tekst(volgendePunt.titel, lang.current)}`"
        @click="naar(volgendePunt)"
      >
        <span class="film__pijl-label">{{ volgendePunt.code }}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 4 8 8-8 8" /></svg>
      </button>

      <button
        v-if="!speler.speelt && !speler.isEinde && speler.status === 'klaar' && !speler.vaart && !sleep?.bewogen && !ui.wachtstand"
        type="button"
        class="film__speel"
        :aria-label="lang.t('video.afspelen')"
        @click="wissel"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
      </button>

      <div v-if="sleep?.bewogen" class="film__sleep" aria-hidden="true">
        <span>{{ sleep.delta >= 0 ? '⏩' : '⏪' }}</span>
        <strong>{{ mmss(speler.tijd) }}</strong>
      </div>

      <div v-if="speler.vaart" class="film__vaart" aria-hidden="true">
        <span>{{ speler.vaart.vooruit ? '⏩' : '⏪' }}</span>
      </div>

      <div v-if="speler.status === 'laden' || (speler.buffert && speler.speelt)" class="film__melding" role="status">
        <span class="spinner" aria-hidden="true"></span>
        <span>{{ lang.t('video.laden') }}</span>
      </div>

      <div v-if="speler.status === 'fout'" class="film__melding film__melding--fout" role="alert">
        <strong>{{ lang.t('video.fout') }}</strong>
        <span>{{ lang.t('video.foutUitleg') }}</span>
      </div>

      <div v-if="speler.isEinde && !ui.wachtstand" class="film__einde">
        <p class="film__einde-titel">{{ lang.t('video.einde') }}</p>
        <p>{{ lang.t('video.eindeTekst') }}</p>
        <button type="button" class="knop knop--rood knop--groot" @click="opnieuw">↺ {{ lang.t('video.opnieuw') }}</button>
      </div>
    </div>
  </div>
</template>
