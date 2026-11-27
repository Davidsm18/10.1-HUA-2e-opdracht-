<script setup>
// Archiefbeeld groot bekijken, met bijschrift, maker en catalogusnummer.
// Vegen of pijlen voor de volgende/vorige foto.
import { computed, ref, watch } from 'vue'
import { useUiStore } from '@/stores/ui'
import { useLangStore } from '@/stores/lang'
import { useContentStore } from '@/stores/content'
import { useSpelerStore } from '@/stores/speler'
import { useGeluid } from '@/composables/useGeluid'
import { useDialoog } from '@/composables/useDialoog'
import { beeldUrl, beeldSrcset, tekst } from '@/composables/useBeeld'

const ui = useUiStore()
const lang = useLangStore()
const content = useContentStore()
const speler = useSpelerStore()
const geluid = useGeluid()
const venster = ref(null)
const veeg = ref(null)
const laadt = ref(true)

// Terwijl je een foto bekijkt, wacht de film even op je.
let hervatten = false
watch(
  () => Boolean(ui.lightbox),
  (open) => {
    if (open) {
      laadt.value = true
      hervatten = speler.speelt
      speler.pauzeer()
    } else if (hervatten) {
      hervatten = false
      if (!ui.wachtstand) speler.speel()
    }
  },
)

const punt = computed(() => (ui.lightbox ? content.punten.find((p) => p.id === ui.lightbox.puntId) : null))
const lijst = computed(() => punt.value?.afbeeldingen || [])
const index = computed(() => ui.lightbox?.index ?? 0)
const afb = computed(() => lijst.value[index.value] || null)

function sluit() {
  ui.lightbox = null
}

function ga(stap) {
  if (!lijst.value.length) return
  geluid.tik()
  laadt.value = true
  ui.lightbox = { ...ui.lightbox, index: (index.value + stap + lijst.value.length) % lijst.value.length }
}

function toets(e) {
  if (!ui.lightbox) return
  if (e.key === 'ArrowRight') ga(1)
  if (e.key === 'ArrowLeft') ga(-1)
}

function drukIn(e) {
  veeg.value = { x: e.clientX, y: e.clientY }
}

function laatLos(e) {
  if (!veeg.value) return
  const dx = e.clientX - veeg.value.x
  const dy = e.clientY - veeg.value.y
  veeg.value = null
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) ga(dx < 0 ? 1 : -1)
}

useDialoog(() => Boolean(ui.lightbox), venster, sluit)
</script>

<template>
  <Transition name="popup">
    <div v-if="afb" class="lightbox" @click.self="sluit" @keydown="toets">
      <div ref="venster" class="lightbox__venster" role="dialog" aria-modal="true" :aria-label="lang.t('lightbox.label')">
        <button type="button" class="popup__sluit lightbox__sluit" :aria-label="lang.t('knoppen.sluiten')" data-autofocus @click="sluit">×</button>

        <figure class="lightbox__figuur" @pointerdown="drukIn" @pointerup="laatLos">
          <div class="lightbox__beeld">
            <span v-if="laadt" class="spinner spinner--licht" aria-hidden="true"></span>
            <img
              :key="afb.uuid || afb.url"
              :src="beeldUrl(afb, 1600)"
              :srcset="beeldSrcset(afb, [960, 1600, 2400])"
              sizes="(min-width: 1100px) 70vw, 95vw"
              :alt="afb.beschrijving || tekst(afb.bijschrift, lang.current)"
              @load="laadt = false"
              @error="laadt = false"
            />
          </div>
          <figcaption class="lightbox__onderschrift">
            <p class="lightbox__bijschrift">{{ tekst(afb.bijschrift, lang.current) || afb.beschrijving }}</p>
            <dl class="lightbox__gegevens">
              <template v-if="afb.maker">
                <dt>{{ lang.t('lightbox.maker') }}</dt>
                <dd>{{ afb.maker }}</dd>
              </template>
              <template v-if="afb.catalogusnummer">
                <dt>{{ lang.t('lightbox.catalogus') }}</dt>
                <dd>{{ afb.catalogusnummer }}</dd>
              </template>
            </dl>
            <p v-if="afb.beschrijving" class="lightbox__archief">
              <span>{{ lang.t('lightbox.archief') }}:</span> <span lang="nl">{{ afb.beschrijving }}</span>
            </p>
            <p v-if="afb.link && !ui.kiosk" class="lightbox__link">
              <a :href="afb.link" target="_blank" rel="noopener">{{ lang.t('lightbox.bekijk') }} ↗</a>
            </p>
            <p v-else-if="afb.catalogusnummer" class="lightbox__link">{{ lang.t('lightbox.zoekOp') }} {{ afb.catalogusnummer }}.</p>
          </figcaption>
        </figure>

        <div v-if="lijst.length > 1" class="lightbox__nav">
          <button type="button" class="lightbox__pijl" :aria-label="lang.t('knoppen.vorigeFoto')" @click="ga(-1)">‹</button>
          <span class="lightbox__teller">{{ index + 1 }} {{ lang.t('lightbox.van') }} {{ lijst.length }}</span>
          <button type="button" class="lightbox__pijl" :aria-label="lang.t('knoppen.volgendeFoto')" @click="ga(1)">›</button>
        </div>
      </div>
    </div>
  </Transition>
</template>
