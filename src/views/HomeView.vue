<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import VideoSpeler from '@/components/app/VideoSpeler.vue'
import RouteBalk from '@/components/app/RouteBalk.vue'
import KaartPaneel from '@/components/app/KaartPaneel.vue'
import InfoPaneel from '@/components/app/InfoPaneel.vue'
import Bediening from '@/components/app/Bediening.vue'
import IntroPopup from '@/components/app/IntroPopup.vue'
import ColofonPopup from '@/components/app/ColofonPopup.vue'
import Lightbox from '@/components/app/Lightbox.vue'
import { useContentStore } from '@/stores/content'
import { useSpelerStore } from '@/stores/speler'
import { useUiStore } from '@/stores/ui'
import { useLangStore } from '@/stores/lang'
import { useGeluid } from '@/composables/useGeluid'
import { useInactief } from '@/composables/useInactief'
import { tekst } from '@/composables/useBeeld'

const content = useContentStore()
const speler = useSpelerStore()
const ui = useUiStore()
const lang = useLangStore()
const geluid = useGeluid()

const vaartochtEl = ref(null)

const huidigPunt = computed(() => content.puntOpTijd(speler.tijd))

// Nieuw punt in beeld: voorlezen voor schermlezers en het geluid van die plek laten horen.
watch(
  () => huidigPunt.value?.id,
  (nieuw, oud) => {
    if (!nieuw || nieuw === oud) return
    const p = huidigPunt.value
    ui.aankondiging = `${lang.t('aria.nuBij')}: ${p.code} – ${tekst(p.titel, lang.current)}`
    if (!speler.vaart && speler.speelt && !ui.wachtstand) geluid.speel(p.geluid)
  },
)

// Na het 'varen' naar een punt: geluid van de plek waar je aankomt.
watch(
  () => speler.vaart,
  (nu, voorheen) => {
    if (voorheen && !nu && !ui.wachtstand && huidigPunt.value) geluid.speel(huidigPunt.value.geluid)
  },
)

// Sfeergeluid (water en bootje) zolang de film speelt.
watch(
  () => speler.speelt && !ui.wachtstand && geluid.aan.value && geluid.ontgrendeld.value,
  (moet) => (moet ? geluid.startSfeer() : geluid.stopSfeer()),
)

// De film staat op 'loop'; mocht een browser toch stoppen aan het eind, dan begint hij opnieuw.
watch(
  () => speler.isEinde,
  (einde) => {
    if (einde) {
      speler.zoek(0)
      speler.speel()
    }
  },
)

onMounted(async () => {
  await content.laad()
  // De film speelt altijd vanzelf (zonder geluid van de film zelf) en begint na afloop opnieuw.
  speler.speel()
  if (ui.kiosk) {
    // Digibord: wachtstand die van een afstand uitnodigt.
    ui.wachtstand = true
  } else if (!ui.introGezien()) {
    ui.introNieuweStart = true
    ui.introOpen = true
  }
  window.addEventListener('keydown', toets)
})

onBeforeUnmount(() => window.removeEventListener('keydown', toets))

// Escape sluit de grote kaart (pop-ups regelen hun eigen Escape).
function toets(e) {
  if (e.key === 'Escape' && ui.kaartGroot && !ui.introOpen && !ui.colofonOpen && !ui.lightbox) ui.kaartGroot = false
}

function eersteAanraking() {
  if (!ui.wachtstand) return
  ui.wachtstand = false
  geluid.ontgrendel()
  ui.introNieuweStart = true
  ui.introOpen = true
}

// Digibord: na een tijd zonder aanraking terug naar het begin (wachtstand).
useInactief(
  () => (ui.kiosk ? content.instellingen.inactiefSeconden || 90 : 0),
  () => {
    if (!ui.kiosk) return
    ui.sluitAlles()
    lang.zet('nl')
    geluid.stopEffect()
    speler.zoek(0)
    speler.speel()
    ui.wachtstand = true
  },
)
</script>

<template>
  <section
    id="vaartocht"
    ref="vaartochtEl"
    class="vaartocht"
    :class="{ 'is-kiosk': ui.kiosk, 'is-wachtstand': ui.wachtstand, 'is-volledig': ui.volledigScherm, 'is-kaart-groot': ui.kaartGroot }"
    :aria-label="lang.t('app.titel')"
    tabindex="-1"
    @pointerdown.capture="eersteAanraking"
  >
    <div class="vaartocht__film">
      <header class="paneelkop paneelkop--film">
        <div class="paneelkop__app">
          <img src="/img/Logo_ingeklapt.png" alt="" width="40" height="40" />
          <div>
            <h1 class="paneelkop__naam">{{ lang.t('app.titel') }}</h1>
            <p class="paneelkop__sub">{{ lang.t('app.ondertitel') }}</p>
          </div>
        </div>
        <p v-if="huidigPunt" class="paneelkop__nu">
          <span class="paneelkop__jaar">1929</span>
          <span class="paneelkop__code" :class="`is-${huidigPunt.type}`" aria-hidden="true">{{ huidigPunt.code }}</span>
          <span class="paneelkop__titel">{{ tekst(huidigPunt.titel, lang.current) }}</span>
        </p>
      </header>
      <VideoSpeler :punt="huidigPunt" />
      <RouteBalk :punt="huidigPunt" />
    </div>

    <div class="vaartocht__zij">
      <KaartPaneel :punt="huidigPunt" />
      <InfoPaneel :punt="huidigPunt" />
    </div>

    <Bediening :doel="vaartochtEl" />

    <IntroPopup />
    <ColofonPopup />
    <Lightbox />

    <div v-if="ui.wachtstand" class="wachtstand" aria-hidden="true">
      <div class="wachtstand__knop">
        <span class="wachtstand__hand">👆</span>
        <span>
          <strong>{{ lang.t('attract.tik') }}</strong>
          <span lang="en">{{ lang.t('attract.tikEn') }}</span>
        </span>
      </div>
    </div>

    <p class="sr-only" aria-live="polite">{{ ui.aankondiging }}</p>
  </section>
</template>
