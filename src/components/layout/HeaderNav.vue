<script setup>
// Header overgenomen uit het 6.1-project (Panorama van Utrecht), in de stijl van hetutrechtsarchief.nl.
// Nieuw: de zoekbalk zoekt plekken langs de vaarroute, en in kioskmodus (digibord) zijn de
// links naar de website van het archief verborgen zodat bezoekers in de app blijven.
import { ref, computed, nextTick } from 'vue'
import { useLangStore } from '@/stores/lang'
import { useUiStore } from '@/stores/ui'
import { useContentStore } from '@/stores/content'
import { useSpelerStore } from '@/stores/speler'
import { tekst } from '@/composables/useBeeld'

const lang = useLangStore()
const ui = useUiStore()
const content = useContentStore()
const speler = useSpelerStore()

const dropdownOpen = ref(null)
const searchOpen = ref(false)
const zoekterm = ref('')
const zoekVeld = ref(null)
const gezocht = ref(false)

const menuItems = computed(() => [
  {
    key: 'onderzoek',
    label: lang.t('header.menu.onderzoek'),
    className: 'onderzoek_nav',
    items: [
      { href: 'https://hetutrechtsarchief.nl/onderzoek/collecties?view=collections', label: 'Collecties' },
      { href: 'https://hetutrechtsarchief.nl/onderzoek/zoek-op-onderwerp', label: 'Zoek op onderwerp' },
      { href: 'https://hetutrechtsarchief.nl/onderzoek/studiezaal', label: 'Studiezaal' },
      { href: 'https://hetutrechtsarchief.nl/onderzoek/bouwdossiers#', label: 'Bouwdossiers' },
      { href: 'https://hetutrechtsarchief.nl/onderzoek/archiefstuk-reserveren', label: 'Archiefstuk inzien' },
      { href: 'https://hetutrechtsarchief.nl/onderzoek/verzoek-tot-digitaliseren', label: 'Verzoek tot digitaliseren' },
      { href: 'https://hetutrechtsarchief.nl/onderzoek/help-mee', label: 'Helpt u mee?' },
      { href: 'https://hetutrechtsarchief.nl/onderzoek/open-data', label: 'Open data' },
      { href: 'https://hetutrechtsarchief.nl/onderzoek/openbaarheid-auteursrecht', label: 'Openbaarheid' },
    ],
  },
  {
    key: 'ontdekken',
    label: lang.t('header.menu.ontdekken'),
    className: 'ontdekken_dropdown',
    items: [
      { href: 'https://hetutrechtsarchief.nl/ontdekken/tentoonstellingen', label: 'Tentoonstellingen' },
      { href: 'https://hetutrechtsarchief.nl/ontdekken/agenda', label: 'Activiteiten' },
      { href: 'https://hetutrechtsarchief.nl/ontdekken/families-en-kinderen', label: 'Families en kinderen' },
      { href: 'https://hetutrechtsarchief.nl/ontdekken/plan-je-bezoek', label: 'Plan je bezoek' },
      { href: 'https://hetutrechtsarchief.nl/ontdekken/rondleidingen', label: 'Rondleidingen' },
      { href: 'https://hetutrechtsarchief.nl/ontdekken/verhalen', label: 'Verhalen' },
      { href: 'https://hetutrechtsarchief.nl/ontdekken/podcasts', label: 'Podcast' },
      { href: 'https://hetutrechtsarchief.nl/ontdekken/utrecht-time-machine', label: 'Utrecht Time Machine' },
    ],
  },
  {
    key: 'onderwijs',
    label: lang.t('header.menu.onderwijs'),
    className: 'onderwijs_dropdown',
    items: [
      { href: 'https://hetutrechtsarchief.nl/onderwijs/basis-onderwijs', label: 'Primair onderwijs' },
      { href: 'https://hetutrechtsarchief.nl/onderwijs/voortgezet-onderwijs', label: 'Voortgezet onderwijs' },
      { href: 'https://hetutrechtsarchief.nl/onderwijs/taalklassen-aanbod', label: 'Taalklassen aanbod' },
      { href: 'https://hetutrechtsarchief.nl/onderwijs/studenten', label: 'Studenten' },
      { href: 'https://hetutrechtsarchief.nl/onderwijs/cursussen', label: 'Cursussen' },
      { href: 'https://hetutrechtsarchief.nl/onderwijs/voorwaarden-groepsbezoek', label: 'Voorwaarden Groepsbezoek' },
    ],
  },
  {
    key: 'vakgenoten',
    label: lang.t('header.menu.vakgenoten'),
    className: 'vakgenoten_dropdown',
    items: [
      { href: 'https://hetutrechtsarchief.nl/vakgenoten/e-depot', label: 'e-depot' },
      { href: 'https://hetutrechtsarchief.nl/vakgenoten/archiefbeheer', label: 'Archiefbeheer' },
      { href: 'https://hetutrechtsarchief.nl/vakgenoten/toezicht', label: 'Toezicht' },
      { href: 'https://hetutrechtsarchief.nl/vakgenoten/toezicht-in-de-praktijk', label: 'Toezicht in de praktijk' },
    ],
  },
  {
    key: 'overons',
    label: lang.t('header.menu.overons'),
    className: 'overons_dropdown',
    items: [
      { href: 'https://hetutrechtsarchief.nl/over-ons/archief-overdragen', label: 'Archief overdragen' },
      { href: 'https://hetutrechtsarchief.nl/over-ons/missie', label: 'Beleid' },
      { href: 'https://hetutrechtsarchief.nl/over-ons/projecten', label: 'Projecten' },
      { href: 'https://hetutrechtsarchief.nl/over-ons/nieuws', label: 'Nieuws' },
      { href: 'https://hetutrechtsarchief.nl/over-ons/medewerkers', label: 'Medewerkers' },
      { href: 'https://hetutrechtsarchief.nl/over-ons/vacatures', label: 'Vacatures' },
      { href: 'https://hetutrechtsarchief.nl/over-ons/word-vriend', label: 'Word vriend' },
      { href: 'https://hetutrechtsarchief.nl/over-ons/toegankelijkheid', label: 'Toegankelijkheid' },
      { href: 'https://hetutrechtsarchief.nl/over-ons/heeft-u-een-klacht', label: 'Heeft u een klacht?' },
    ],
  },
])

// Zoeken in de punten langs de route (titel, code en tekst, in beide talen).
// Treffers in de titel of code komen bovenaan, treffers in de tekst daarna.
const resultaten = computed(() => {
  const q = zoekterm.value.trim().toLowerCase()
  if (!q) return []
  const bevat = (v) => String(v || '').toLowerCase().includes(q)
  return content.zichtbaar
    .map((p) => {
      let score = 0
      if (String(p.code).toLowerCase() === q) score = 3
      else if (bevat(p.titel?.nl) || bevat(p.titel?.en)) score = 2
      else if (bevat(p.tekst?.nl) || bevat(p.tekst?.en)) score = 1
      return { p, score }
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.p.s - b.p.s)
    .map((r) => r.p)
    .slice(0, 6)
})

function toggleDropdown(key) {
  dropdownOpen.value = dropdownOpen.value === key ? null : key
}

async function toggleSearch() {
  searchOpen.value = !searchOpen.value
  if (searchOpen.value) {
    await nextTick()
    zoekVeld.value?.focus()
  } else {
    zoekterm.value = ''
    gezocht.value = false
  }
}

function zoek() {
  gezocht.value = true
  if (resultaten.value.length === 1) kies(resultaten.value[0])
}

function kies(punt) {
  searchOpen.value = false
  zoekterm.value = ''
  gezocht.value = false
  document.getElementById('vaartocht')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  speler.vaarNaar(punt.tSpring)
}

function sluitDropdowns(event) {
  if (!event.target.closest('.main-nav')) dropdownOpen.value = null
}

function toets(event) {
  if (event.key === 'Escape') {
    dropdownOpen.value = null
    if (searchOpen.value) toggleSearch()
  }
}
</script>

<template>
  <header class="site-header" :class="{ 'is-kiosk': ui.kiosk }" @click="sluitDropdowns" @keydown="toets">
    <div class="header-inner">
      <button
        type="button"
        class="search-toggle"
        :aria-expanded="searchOpen"
        aria-controls="site-search"
        :aria-label="lang.t('header.searchOpenen')"
        @click.stop="toggleSearch"
      >
        <!-- Zoals in 6.1: vergrootglas en kruisje faden in elkaar over -->
        <span class="search_icon" :class="{ 'is-weg': searchOpen }" aria-hidden="true">
          <img src="/img/search_icon.png" alt="" />
        </span>
        <span id="search-close" :class="{ 'is-weg': !searchOpen }" aria-hidden="true">✕</span>
      </button>

      <p v-if="ui.kiosk" class="kiosk-titel">
        {{ lang.t('app.titel') }} <span>· {{ lang.t('app.ondertitel') }}</span>
      </p>

      <nav v-else class="main-nav" :aria-label="lang.t('header.hoofdmenu')">
        <ul class="main-nav__list">
          <li
            v-for="menu in menuItems"
            :key="menu.key"
            :class="[menu.className, { dropdown_open: dropdownOpen === menu.key }]"
          >
            <button
              type="button"
              class="main-nav__link"
              :aria-expanded="dropdownOpen === menu.key"
              @click.stop="toggleDropdown(menu.key)"
            >
              <span class="dropdown_arrow" aria-hidden="true">›</span>
              <span>{{ menu.label }}</span>
            </button>
            <ul class="dropdown-menu">
              <li v-for="item in menu.items" :key="item.href">
                <a :href="item.href">{{ item.label }}</a>
              </li>
            </ul>
          </li>

          <li class="contact_nav">
            <a href="https://hetutrechtsarchief.nl/contact" class="main-nav__link main-nav__link--plain">{{ lang.t('header.contact') }}</a>
          </li>

          <li class="english_nav">
            <button
              type="button"
              class="main-nav__link main-nav__link--italic main-nav__lang-toggle"
              :lang="lang.current === 'nl' ? 'en' : 'nl'"
              @click.stop="lang.toggle"
            >
              {{ lang.t('header.langToggle') }}
            </button>
          </li>
        </ul>
      </nav>

      <button
        v-if="ui.kiosk"
        type="button"
        class="main-nav__link main-nav__link--italic main-nav__lang-toggle kiosk-taal"
        :lang="lang.current === 'nl' ? 'en' : 'nl'"
        @click.stop="lang.toggle"
      >
        {{ lang.t('header.langToggle') }}
      </button>

      <span v-if="ui.kiosk" class="site-logo">
        <img src="/img/Logo_ingeklapt.png" alt="Het Utrechts Archief" />
      </span>
      <a v-else href="https://hetutrechtsarchief.nl/" class="site-logo">
        <img src="/img/Logo_ingeklapt.png" :alt="lang.t('header.logoAlt')" />
      </a>
    </div>

    <div class="search-bar" id="site-search" :class="{ 'is-open': searchOpen }" :aria-hidden="!searchOpen" :inert="!searchOpen">
      <form action="#" method="get" class="search-bar__form" role="search" @submit.prevent="zoek">
        <label class="sr-only" for="zoekveld">{{ lang.t('header.searchLabel') }}</label>
        <input
          id="zoekveld"
          ref="zoekVeld"
          v-model="zoekterm"
          type="search"
          name="q"
          autocomplete="off"
          :placeholder="lang.t('header.searchPlaceholder')"
          @input="gezocht = false"
        />
        <button type="submit">{{ lang.t('header.searchSubmit') }}</button>
      </form>
      <div v-if="zoekterm.trim()" class="zoekresultaten" aria-live="polite">
        <p v-if="!resultaten.length && gezocht" class="zoekresultaten__leeg">{{ lang.t('header.searchGeen') }}</p>
        <ul v-else-if="resultaten.length" class="zoekresultaten__lijst">
          <li v-for="p in resultaten" :key="p.id">
            <button type="button" class="zoekresultaat" @click="kies(p)">
              <span class="zoekresultaat__code">{{ p.code }}</span>
              <span>{{ tekst(p.titel, lang.current) }}</span>
              <span class="zoekresultaat__pijl" aria-hidden="true">›</span>
            </button>
          </li>
        </ul>
      </div>
    </div>
  </header>
</template>
