<script setup>
// Informatie over de plek waar de boot nu vaart: tekst uit het archief, een kijkvraag voor
// kinderen en de oude foto's en tekeningen van die plek.
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useLangStore } from '@/stores/lang'
import { useUiStore } from '@/stores/ui'
import { useSpelerStore } from '@/stores/speler'
import { useGeluid } from '@/composables/useGeluid'
import { beeldUrl, beeldSrcset, tekst } from '@/composables/useBeeld'

const props = defineProps({ punt: { type: Object, default: null } })

const lang = useLangStore()
const ui = useUiStore()
const speler = useSpelerStore()
const geluid = useGeluid()

// Leest of tikt iemand in dit paneel? Dan blijft deze plek even staan, ook al vaart de film door.
const VASTHOUDEN_MS = 15000
const vast = ref(null)
let timer = 0

const getoond = computed(() => vast.value || props.punt)
const looptAchter = computed(() => vast.value && props.punt && vast.value.id !== props.punt.id)

function houdVast() {
  if (!getoond.value) return
  vast.value = getoond.value
  clearTimeout(timer)
  timer = setTimeout(() => (vast.value = null), VASTHOUDEN_MS)
}

function terugNaarNu() {
  clearTimeout(timer)
  vast.value = null
}

// Bij de wachtstand of na varen naar een punt weer gewoon de film volgen.
watch(() => ui.wachtstand, terugNaarNu)
watch(
  () => speler.vaart,
  (v) => {
    if (v) terugNaarNu()
  },
)
onBeforeUnmount(() => clearTimeout(timer))

const titel = computed(() => tekst(getoond.value?.titel, lang.current))
const alineas = computed(() =>
  tekst(getoond.value?.tekst, lang.current)
    .split(/\n\s*\n/)
    .map((a) => a.trim())
    .filter(Boolean),
)
const kijkvraag = computed(() => tekst(getoond.value?.kijkvraag, lang.current))
// 'Op weg naar' zolang de boot er nog niet is, 'Je vaart nu langs' als hij er is.
const label = computed(() => {
  if (looptAchter.value) return lang.t('app.eerder')
  const p = getoond.value
  if (p && p.type !== 'start' && Number.isFinite(p.tAankomst) && speler.tijd < p.tAankomst - 1.5) return lang.t('app.opWegNaar')
  return lang.t('app.nu')
})

const soort = computed(() => {
  if (getoond.value?.type === 'brug') return lang.t('app.brug')
  if (getoond.value?.type === 'start') return lang.t('app.start')
  return lang.t('app.plek')
})
const afbeeldingen = computed(() => getoond.value?.afbeeldingen || [])

function bijschrift(afb) {
  return tekst(afb.bijschrift, lang.current) || afb.beschrijving || ''
}

function open(index) {
  geluid.ontgrendel()
  geluid.tik()
  ui.lightbox = { puntId: getoond.value.id, index }
}

defineExpose({ terugNaarNu })
</script>

<template>
  <article
    class="infopaneel paneel"
    :aria-labelledby="getoond ? 'info-titel' : undefined"
    @pointerdown="houdVast"
    @wheel.passive="houdVast"
    @touchmove.passive="houdVast"
    @focusin="houdVast"
  >
    <button v-if="looptAchter" type="button" class="infopaneel__nu" @click.stop="terugNaarNu">
      ▶ {{ lang.t('app.terugNaarNu') }}: {{ punt.code }} · {{ tekst(punt.titel, lang.current) }}
    </button>
    <Transition name="info" mode="out-in">
      <div v-if="getoond" :key="getoond.id" class="infopaneel__inhoud">
        <header class="infopaneel__kop">
          <span class="infopaneel__code" :class="`is-${getoond.type}`" aria-hidden="true">{{ getoond.code }}</span>
          <div>
            <p class="infopaneel__label">{{ label }} · {{ soort }}</p>
            <h2 id="info-titel" class="infopaneel__titel">{{ titel }}</h2>
          </div>
        </header>

        <div class="infopaneel__scroll">
          <p v-for="(alinea, i) in alineas" :key="i" class="infopaneel__tekst">{{ alinea }}</p>

          <aside v-if="kijkvraag" class="kijkvraag">
            <span class="kijkvraag__icoon" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="M12 5C6.5 5 2.7 9.3 1.5 12c1.2 2.7 5 7 10.5 7s9.3-4.3 10.5-7C21.3 9.3 17.5 5 12 5Zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8Z" /></svg>
            </span>
            <p><strong>{{ lang.t('app.kijkGoed') }}</strong> {{ kijkvraag }}</p>
          </aside>

          <section v-if="afbeeldingen.length" class="fotos" :aria-label="lang.t('app.fotos')">
            <h3 class="fotos__titel">{{ lang.t('app.fotos') }} <span>({{ afbeeldingen.length }})</span></h3>
            <ul class="fotos__lijst">
              <li v-for="(afb, i) in afbeeldingen" :key="afb.uuid || afb.url || i">
                <button type="button" class="foto" :aria-label="`${lang.t('app.fotoOpenen')}: ${bijschrift(afb)}`" @click="open(i)">
                  <img
                    :src="beeldUrl(afb, 480)"
                    :srcset="beeldSrcset(afb, [320, 480, 800])"
                    sizes="(min-width: 1100px) 14vw, 40vw"
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                  <span class="foto__bijschrift">{{ bijschrift(afb) }}</span>
                </button>
              </li>
            </ul>
          </section>
          <p v-else-if="getoond.type !== 'start'" class="fotos__leeg">{{ lang.t('app.geenFotos') }}</p>
        </div>
      </div>
    </Transition>
  </article>
</template>
