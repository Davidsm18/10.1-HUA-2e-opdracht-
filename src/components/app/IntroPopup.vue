<script setup>
// Korte uitleg bij de start: wat is de applicatie en wat kun je ermee? Weg te klikken.
import { ref } from 'vue'
import { useUiStore } from '@/stores/ui'
import { useLangStore } from '@/stores/lang'
import { useContentStore } from '@/stores/content'
import { useSpelerStore } from '@/stores/speler'
import { useGeluid } from '@/composables/useGeluid'
import { useDialoog } from '@/composables/useDialoog'
import { tekst } from '@/composables/useBeeld'

const ui = useUiStore()
const lang = useLangStore()
const content = useContentStore()
const speler = useSpelerStore()
const geluid = useGeluid()
const venster = ref(null)

function sluit() {
  ui.introOpen = false
  ui.introNieuweStart = false
  ui.markeerIntroGezien()
}

function start() {
  const nieuweBezoeker = ui.introNieuweStart
  geluid.ontgrendel()
  sluit()
  if (speler.isEinde || nieuweBezoeker) speler.zoek(0)
  speler.speel()
}

useDialoog(() => ui.introOpen, venster, sluit)

const ICONEN = {
  play: 'M8 5v14l11-7z',
  kaart: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Zm0 2.2 6 2v11.6l-6-2V6.2Z',
  punt: 'M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z',
  schuif: 'M3 12l5-5v3h8V7l5 5-5 5v-3H8v3z',
  foto: 'M4 5h16v14H4zM6 15l3.5-4.5 2.5 3 3.5-4.5L18 15z',
}
</script>

<template>
  <Transition name="popup">
    <div v-if="ui.introOpen" class="popup" @click.self="sluit">
      <div ref="venster" class="popup__venster popup__venster--intro" role="dialog" aria-modal="true" aria-labelledby="intro-titel">
        <button type="button" class="popup__sluit" :aria-label="lang.t('intro.sluitAria')" @click="sluit">×</button>

        <div class="intro__taal" role="group" aria-label="Taal / Language">
          <button type="button" :aria-pressed="lang.current === 'nl'" lang="nl" @click="lang.zet('nl')">NL</button>
          <button type="button" :aria-pressed="lang.current === 'en'" lang="en" @click="lang.zet('en')">EN</button>
        </div>

        <div class="intro__kop">
          <img src="/img/Logo_uitgeklapt.png" alt="Het Utrechts Archief" width="96" height="96" />
          <div>
            <p class="intro__jaar">1929 – 2027 · 900 jaar Oudegracht</p>
            <h2 id="intro-titel" class="popup__titel">{{ tekst(content.instellingen.intro.titel, lang.current) }}</h2>
          </div>
        </div>

        <p class="intro__tekst">{{ tekst(content.instellingen.intro.tekst, lang.current) }}</p>

        <h3 class="intro__subkop">{{ lang.t('intro.zoWerktHet') }}</h3>
        <ol class="intro__stappen">
          <li v-for="(stap, i) in lang.t('intro.stappen')" :key="i">
            <span class="intro__icoon" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path :d="ICONEN[stap.icoon]" /></svg>
            </span>
            <span>{{ stap.tekst }}</span>
          </li>
        </ol>

        <button v-if="ui.introNieuweStart" type="button" class="knop knop--rood knop--groot intro__start" data-autofocus @click="start">
          {{ lang.t('intro.start') }} ›
        </button>
      </div>
    </div>
  </Transition>
</template>
