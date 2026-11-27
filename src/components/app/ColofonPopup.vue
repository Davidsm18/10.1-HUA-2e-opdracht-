<script setup>
// Colofon: algemene informatie over Het Utrechts Archief, de applicatie en de makers.
import { ref } from 'vue'
import { useUiStore } from '@/stores/ui'
import { useLangStore } from '@/stores/lang'
import { useContentStore } from '@/stores/content'
import { useDialoog } from '@/composables/useDialoog'
import { tekst } from '@/composables/useBeeld'

const ui = useUiStore()
const lang = useLangStore()
const content = useContentStore()
const venster = ref(null)

function sluit() {
  ui.colofonOpen = false
}

useDialoog(() => ui.colofonOpen, venster, sluit)
</script>

<template>
  <Transition name="popup">
    <div v-if="ui.colofonOpen" class="popup" @click.self="sluit">
      <div ref="venster" class="popup__venster popup__venster--colofon" role="dialog" aria-modal="true" aria-labelledby="colofon-titel">
        <button type="button" class="popup__sluit" :aria-label="lang.t('knoppen.sluiten')" data-autofocus @click="sluit">×</button>

        <div class="colofon__kop">
          <img src="/img/Logo_uitgeklapt.png" alt="Het Utrechts Archief" width="88" height="88" />
          <h2 id="colofon-titel" class="popup__titel">{{ lang.t('colofon.titel') }}</h2>
        </div>

        <div class="colofon__kolommen">
          <section>
            <h3>{{ lang.t('colofon.overHua') }}</h3>
            <p>{{ lang.t('colofon.overHuaTekst') }}</p>
            <p class="colofon__klein">{{ lang.t('colofon.adres') }}</p>
            <p v-if="!ui.kiosk" class="colofon__klein">
              <a href="https://hetutrechtsarchief.nl/" target="_blank" rel="noopener">hetutrechtsarchief.nl</a>
            </p>
            <p v-else class="colofon__klein">hetutrechtsarchief.nl</p>
          </section>

          <section>
            <h3>{{ lang.t('colofon.overApp') }}</h3>
            <p>{{ tekst(content.instellingen.colofon.tekst, lang.current) }}</p>
            <h3>{{ lang.t('colofon.makers') }}</h3>
            <p class="colofon__makers">{{ content.instellingen.colofon.makers }}</p>
          </section>
        </div>

        <section class="colofon__bronnen">
          <h3>{{ lang.t('colofon.bronnen') }}</h3>
          <ul>
            <li>{{ lang.t('colofon.bronFilm') }}</li>
            <li>{{ lang.t('colofon.bronBeeld') }}</li>
            <li>{{ lang.t('colofon.bronTekst') }}</li>
            <li>{{ lang.t('colofon.bronKaart') }}</li>
            <li>{{ lang.t('colofon.bronGeluid') }}</li>
          </ul>
        </section>
      </div>
    </div>
  </Transition>
</template>
