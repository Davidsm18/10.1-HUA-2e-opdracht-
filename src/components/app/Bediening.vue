<script setup>
// Grote knoppen voor het digibord: afspelen, geluid, uitleg, colofon, taal en volledig scherm.
import { onBeforeUnmount, onMounted } from 'vue'
import { useSpelerStore } from '@/stores/speler'
import { useUiStore } from '@/stores/ui'
import { useLangStore } from '@/stores/lang'
import { useGeluid } from '@/composables/useGeluid'

const props = defineProps({ doel: { type: Object, default: null } })

const speler = useSpelerStore()
const ui = useUiStore()
const lang = useLangStore()
const geluid = useGeluid()

function speelPauze() {
  geluid.ontgrendel()
  speler.wissel()
}

function geluidWissel() {
  geluid.ontgrendel()
  geluid.wisselAan()
}

function uitleg() {
  geluid.ontgrendel()
  geluid.tik()
  ui.introOpen = true
}

function colofon() {
  geluid.ontgrendel()
  geluid.tik()
  ui.colofonOpen = true
}

function taal() {
  geluid.tik()
  lang.toggle()
}

async function volledigScherm() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await (props.doel || document.documentElement).requestFullscreen()
  } catch {
    // Volledig scherm niet toegestaan (bijv. in een iframe) — niets aan de hand.
  }
}

function opFullscreen() {
  ui.volledigScherm = Boolean(document.fullscreenElement)
}

onMounted(() => document.addEventListener('fullscreenchange', opFullscreen))
onBeforeUnmount(() => document.removeEventListener('fullscreenchange', opFullscreen))
</script>

<template>
  <div class="bediening" role="toolbar" :aria-label="lang.t('app.titel')">
    <div class="bediening__titel">
      <img src="/img/Logo_ingeklapt.png" alt="" width="44" height="44" />
      <div>
        <p class="bediening__naam">{{ lang.t('app.titel') }}</p>
        <p class="bediening__sub">{{ lang.t('app.ondertitel') }}</p>
      </div>
    </div>

    <div class="bediening__knoppen">
      <button type="button" class="bknop bknop--hoofd" :aria-label="speler.speelt ? lang.t('video.pauzeren') : lang.t('video.afspelen')" @click="speelPauze">
        <svg v-if="speler.speelt" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" /></svg>
        <svg v-else viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
        <span>{{ speler.speelt ? lang.t('knoppen.pauze') : lang.t('knoppen.afspelen') }}</span>
      </button>

      <button type="button" class="bknop" :aria-pressed="geluid.aan.value" @click="geluidWissel">
        <svg v-if="geluid.aan.value" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 9v6h4l5 4V5L8 9H4z" /><path class="lijn" d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" />
        </svg>
        <svg v-else viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 9v6h4l5 4V5L8 9H4z" /><path class="lijn" d="m16 9 6 6m0-6-6 6" />
        </svg>
        <span>{{ geluid.aan.value ? lang.t('knoppen.geluidAan') : lang.t('knoppen.geluidUit') }}</span>
      </button>

      <button type="button" class="bknop" @click="uitleg">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle class="lijn" cx="12" cy="12" r="9.5" /><path d="M11 16.5h2V18.5h-2zM12 5.8c2.3 0 4 1.5 4 3.5 0 1.6-1 2.4-1.9 3-.7.5-1.1.8-1.1 1.7v.5h-2v-.7c0-1.6.9-2.3 1.7-2.8.7-.5 1.3-.9 1.3-1.7 0-.9-.8-1.6-2-1.6s-2 .7-2.1 1.8l-2-.2c.2-2.1 1.9-3.5 4.1-3.5z" /></svg>
        <span>{{ lang.t('knoppen.uitleg') }}</span>
      </button>

      <button type="button" class="bknop" @click="colofon">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle class="lijn" cx="12" cy="12" r="9.5" /><path d="M11 10h2v8h-2zM11 6h2v2h-2z" /></svg>
        <span>{{ lang.t('knoppen.colofon') }}</span>
      </button>

      <button type="button" class="bknop bknop--taal" :lang="lang.current === 'nl' ? 'en' : 'nl'" @click="taal">
        <span class="bknop__taal" aria-hidden="true">{{ lang.t('knoppen.taalKort') }}</span>
        <span>{{ lang.t('knoppen.taal') }}</span>
      </button>

      <button type="button" class="bknop" @click="volledigScherm">
        <svg v-if="!ui.volledigScherm" viewBox="0 0 24 24" aria-hidden="true"><path class="lijn" d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" /></svg>
        <svg v-else viewBox="0 0 24 24" aria-hidden="true"><path class="lijn" d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5" /></svg>
        <span>{{ ui.volledigScherm ? lang.t('knoppen.verlaatVolledigScherm') : lang.t('knoppen.volledigScherm') }}</span>
      </button>
    </div>
  </div>
</template>
