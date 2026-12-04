<script setup>
// Footer overgenomen uit het 6.1-project (stijl van hetutrechtsarchief.nl).
// Nieuw: het nieuwsbriefformulier controleert het e-mailadres en geeft netjes terugkoppeling.
// In deze applicatie wordt er niets opgeslagen of verstuurd.
import { ref } from 'vue'
import { useLangStore } from '@/stores/lang'

const lang = useLangStore()
const email = ref('')
const melding = ref('')
const isFout = ref(false)

const planLinks = [
  { href: 'https://hetutrechtsarchief.nl/expo', label: 'Expo - Hamburgerstraat 28' },
  { href: 'https://hetutrechtsarchief.nl/studiezaal-en-depot', label: 'Studiezaal - Alexander Numankade 199 - 201' },
]

const onderzoekLinks = [
  { href: 'https://hetutrechtsarchief.nl/onderzoek/collecties', label: 'Archieven doorzoeken' },
  { href: 'https://hetutrechtsarchief.nl/beeldmateriaal-bekijken/', label: 'Beeldmateriaal bekijken' },
  { href: 'https://hetutrechtsarchief.nl/bouwtekeningen-en-woonomgeving', label: 'Bouwtekeningen' },
  { href: 'https://hetutrechtsarchief.nl/onderzoek/resultaten/personen-mais?mivast=39&mizig=100&miadt=39&miview=tbl&milang=nl', label: 'Personen zoeken' },
]

const overOnsLinks = [
  { href: 'https://hetutrechtsarchief.nl/over-ons/nieuws', label: 'Nieuws' },
  { href: 'https://hetutrechtsarchief.nl/ontdekken/agenda', label: 'Agenda' },
  { href: 'https://hetutrechtsarchief.nl/uw-materiaal-in-ons-archief', label: 'Uw materiaal in ons archief' },
  { href: 'https://hetutrechtsarchief.nl/contact', label: 'Contact' },
  { href: 'https://hetutrechtsarchief.nl/toegankelijkheid', label: 'Toegankelijkheid' },
  { href: 'https://hetutrechtsarchief.nl/disclaimer-colofon', label: 'Auteursrecht en disclaimer' },
  { href: 'https://hetutrechtsarchief.nl/privacyverklaring', label: 'Privacyverklaring' },
  { href: 'https://hetutrechtsarchief.nl/anbi', label: 'ANBI' },
]

const socialLinks = [
  { href: 'https://www.facebook.com/HetUtrechtsArchief', label: 'F', aria: 'Facebook' },
  { href: 'https://www.instagram.com/hetutrechtsarchief/', label: 'I', aria: 'Instagram' },
  { href: 'https://www.youtube.com/user/hetutrechtsarchief', label: 'Y', aria: 'YouTube' },
  { href: 'https://hetutrechtsarchief.nl/over-ons/nieuws?format=feed', label: 'RSS', aria: 'RSS' },
]

function aanmelden() {
  const waarde = email.value.trim()
  const geldig = /^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i.test(waarde)
  isFout.value = !geldig
  if (!waarde) {
    melding.value = lang.current === 'en' ? 'Please enter your email address.' : 'Vul je e-mailadres in.'
  } else if (!geldig) {
    melding.value = lang.current === 'en' ? 'This is not a valid email address.' : 'Dit is geen geldig e-mailadres.'
  } else {
    melding.value =
      lang.current === 'en'
        ? 'Thank you! (Demo: this application does not store your email address. Sign up via hetutrechtsarchief.nl.)'
        : 'Bedankt! (Demo: op deze website wordt je e-mailadres niet opgeslagen. Aanmelden kan via hetutrechtsarchief.nl.)'
    email.value = ''
  }
}
</script>

<template>
  <footer class="site-footer">
    <div class="footer-inner">
      <div class="footer-columns">
        <div class="footer-column">
          <h2 class="footer-title">Plan een bezoek</h2>
          <ul class="footer-linklist">
            <li v-for="link in planLinks" :key="link.href">
              <a :href="link.href">{{ link.label }}</a>
            </li>
          </ul>

          <h3 class="footer-subtitle">Onderzoek</h3>
          <ul class="footer-linklist">
            <li v-for="link in onderzoekLinks" :key="link.href">
              <a :href="link.href">{{ link.label }}</a>
            </li>
          </ul>
        </div>

        <div class="footer-column">
          <h2 class="footer-title">Over ons</h2>
          <ul class="footer-linklist">
            <li v-for="link in overOnsLinks" :key="link.href">
              <a :href="link.href">{{ link.label }}</a>
            </li>
            <li>
              <button type="button" class="footer-link-italic footer-lang-toggle" :lang="lang.current === 'nl' ? 'en' : 'nl'" @click="lang.toggle">
                {{ lang.t('header.langToggle') }}
              </button>
            </li>
          </ul>
        </div>

        <div class="footer-column-contact">
          <h2 class="footer-title">Contact</h2>
          <ul class="footer-contact-list">
            <li>
              <span class="footer-contact-icon" aria-hidden="true"><svg class="footer-contact-svg" viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1z" /></svg></span>
              <a href="tel:+31302866611" aria-label="Bel Het Utrechts Archief: (030) 286 66 11">(030) 286 66 11</a>
            </li>
            <li>
              <span class="footer-contact-icon" aria-hidden="true">@</span>
              <a href="mailto:inlichtingen@hetutrechtsarchief.nl">inlichtingen@hetutrechtsarchief.nl</a>
            </li>
            <li>
              <span class="footer-contact-icon" aria-hidden="true"><svg class="footer-contact-svg" viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M3 5h18v14H3zm2 2v.5l7 4.5 7-4.5V7zm0 2.9V17h14V9.9l-7 4.5z" /></svg></span>
              <span>Postadres: Postbus 131, 3500 AC Utrecht</span>
            </li>
            <li>
              <span class="footer-contact-icon" aria-hidden="true"><svg class="footer-contact-svg" viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M4 4h16v12H8l-4 4zm2 2v9.2L7.2 14H18V6z" /></svg></span>
              <span>Chat: di t/m do 9.00 - 13.00 uur</span>
            </li>
          </ul>

          <div class="footer-social">
            <p class="footer-subtitle">Volg ons op</p>
            <div class="footer-social-links">
              <a v-for="s in socialLinks" :key="s.href" :href="s.href" :aria-label="s.aria">{{ s.label }}</a>
            </div>
          </div>
        </div>
      </div>

      <div class="footer-newsletter">
        <h2 class="footer-newsletter-title">Blijf op de hoogte van het laatste nieuws</h2>
        <form action="#" method="post" class="footer-newsletter-form" novalidate @submit.prevent="aanmelden">
          <label class="sr-only" for="nieuwsbrief-email">E-mailadres</label>
          <input
            id="nieuwsbrief-email"
            v-model="email"
            type="email"
            name="email"
            autocomplete="email"
            placeholder="E-mailadres"
            :aria-invalid="isFout ? 'true' : 'false'"
            aria-describedby="nieuwsbrief-melding"
          />
          <button type="submit">Verstuur</button>
        </form>
        <p id="nieuwsbrief-melding" class="footer-newsletter-melding" :class="{ 'is-fout': isFout }" aria-live="polite">{{ melding }}</p>
      </div>

      <div class="footer-kvk">
        <p>IBAN: NL66RABO0123881641</p>
        <p>KvK: 62047302</p>
        <p>BTW: NL807024594B01</p>
      </div>
    </div>
  </footer>
</template>
