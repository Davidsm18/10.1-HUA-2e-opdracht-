// Geluiden voor de vaartocht, volledig gemaakt met de Web Audio API (geen muziek, geen
// losse geluidsbestanden). Er is één sfeergeluid (water + zacht bootmotortje) en per plek
// een kort geluid, bijvoorbeeld klokken bij de Gaardbrug (zicht op de Domtoren) of
// meeuwen bij de Vismarkt.
import { ref } from 'vue'

const OPSLAG_KEY = 'oudegrachtGeluid'

function leesVoorkeur() {
  try {
    return localStorage.getItem(OPSLAG_KEY) !== 'uit'
  } catch {
    return true
  }
}

const aan = ref(leesVoorkeur())
const ontgrendeld = ref(false)

let ctx = null
let master = null
let sfeer = null
let huidigEffect = null
const buffers = {}

export const GELUIDEN = [
  { id: 'geen', nl: 'Geen geluid', en: 'No sound' },
  { id: 'water', nl: 'Kabbelend water', en: 'Lapping water' },
  { id: 'klokken', nl: 'Klokken (Domtoren)', en: 'Bells (Dom Tower)' },
  { id: 'werf', nl: 'Werf: kloppen en sjouwen', en: 'Wharf: knocking and hauling' },
  { id: 'cafe', nl: 'Café: glazen en stemmen', en: 'Café: glasses and voices' },
  { id: 'markt', nl: 'Markt: geroezemoes', en: 'Market: murmuring crowd' },
  { id: 'paard', nl: 'Paard en tram op de brug', en: 'Horse and tram on the bridge' },
  { id: 'meeuwen', nl: 'Meeuwen bij de vismarkt', en: 'Gulls at the fish market' },
  { id: 'handbel', nl: 'Handbel van de stadsomroeper', en: "Town crier's handbell" },
  { id: 'tunnel', nl: 'Druppels in de tunnel', en: 'Drips in the tunnel' },
]

function maakContext() {
  if (ctx) return ctx
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return null
  ctx = new AC()
  master = ctx.createGain()
  master.gain.value = aan.value ? 0.9 : 0
  const compressor = ctx.createDynamicsCompressor()
  master.connect(compressor)
  compressor.connect(ctx.destination)
  return ctx
}

/** Moet aangeroepen worden vanuit een aanraking/klik (beleid van browsers). */
function ontgrendel() {
  const c = maakContext()
  if (!c) return
  if (c.state === 'suspended') c.resume()
  ontgrendeld.value = true
}

function klaar() {
  return ctx && ctx.state === 'running' && aan.value
}

function zetAan(waarde) {
  aan.value = Boolean(waarde)
  try {
    localStorage.setItem(OPSLAG_KEY, aan.value ? 'aan' : 'uit')
  } catch {
    // opslag geblokkeerd: geen probleem
  }
  if (!ctx) return
  const t = ctx.currentTime
  master.gain.cancelScheduledValues(t)
  master.gain.setValueAtTime(master.gain.value, t)
  master.gain.linearRampToValueAtTime(aan.value ? 0.9 : 0, t + 0.3)
}

function wisselAan() {
  if (!ctx) ontgrendel()
  zetAan(!aan.value)
}

// ---------- bouwstenen ----------

function ruisBuffer(soort = 'wit', seconden = 2) {
  const sleutel = `${soort}-${seconden}`
  if (buffers[sleutel]) return buffers[sleutel]
  const lengte = Math.floor(ctx.sampleRate * seconden)
  const buffer = ctx.createBuffer(1, lengte, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  let vorige = 0
  for (let i = 0; i < lengte; i++) {
    const wit = Math.random() * 2 - 1
    if (soort === 'bruin') {
      vorige = (vorige + 0.02 * wit) / 1.02
      data[i] = vorige * 3.5
    } else {
      data[i] = wit
    }
  }
  buffers[sleutel] = buffer
  return buffer
}

function ruisBron(soort, seconden, herhaal = true) {
  const bron = ctx.createBufferSource()
  bron.buffer = ruisBuffer(soort, seconden)
  bron.loop = herhaal
  return bron
}

function filter(type, freq, q = 1) {
  const f = ctx.createBiquadFilter()
  f.type = type
  f.frequency.value = freq
  f.Q.value = q
  return f
}

function versterker(waarde = 1) {
  const g = ctx.createGain()
  g.gain.value = waarde
  return g
}

/** Kort omhullende: snel aan, exponentieel uitsterven. */
function omhullende(gain, t0, piek, verval, aanzet = 0.004) {
  gain.gain.setValueAtTime(0.0001, t0)
  gain.gain.linearRampToValueAtTime(piek, t0 + aanzet)
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + aanzet + verval)
}

/** Een klok of bel: optelling van boventonen die elk uitsterven. */
function bel(uit, t0, grondtoon, verhoudingen, sterktes, vervallen, volume) {
  verhoudingen.forEach((v, i) => {
    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.value = grondtoon * v * (1 + (Math.random() - 0.5) * 0.002)
    const g = versterker(0)
    omhullende(g, t0, (sterktes[i] ?? 0.2) * volume, vervallen[i] ?? 1, 0.003)
    osc.connect(g)
    g.connect(uit)
    osc.start(t0)
    osc.stop(t0 + (vervallen[i] ?? 1) + 0.1)
  })
}

/** Korte tik of klop: ruis door een bandfilter. */
function klop(uit, t0, freq, q, piek, verval) {
  const bron = ruisBron('wit', 1, false)
  const bp = filter('bandpass', freq, q)
  const g = versterker(0)
  omhullende(g, t0, piek, verval, 0.002)
  bron.connect(bp)
  bp.connect(g)
  g.connect(uit)
  bron.start(t0)
  bron.stop(t0 + verval + 0.05)
}

function bons(uit, t0, van, naar, piek, verval) {
  const osc = ctx.createOscillator()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(van, t0)
  osc.frequency.exponentialRampToValueAtTime(naar, t0 + verval)
  const g = versterker(0)
  omhullende(g, t0, piek, verval, 0.003)
  osc.connect(g)
  g.connect(uit)
  osc.start(t0)
  osc.stop(t0 + verval + 0.05)
}

/** Geroezemoes van stemmen: gefilterde ruis met 'lettergrepen'. */
function geroezemoes(uit, t0, duur, stemmen, volume) {
  const totaal = versterker(0)
  totaal.gain.setValueAtTime(0, t0)
  totaal.gain.linearRampToValueAtTime(volume, t0 + 0.6)
  totaal.gain.setValueAtTime(volume, t0 + duur - 0.8)
  totaal.gain.linearRampToValueAtTime(0, t0 + duur)
  const lp = filter('lowpass', 2400, 0.7)
  totaal.connect(lp)
  lp.connect(uit)
  for (let s = 0; s < stemmen; s++) {
    const bron = ruisBron('wit', 2)
    const formant = filter('bandpass', 380 + Math.random() * 900, 6 + Math.random() * 4)
    const g = versterker(0)
    let t = t0 + Math.random() * 0.4
    while (t < t0 + duur) {
      const lengte = 0.09 + Math.random() * 0.22
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(0.4 + Math.random() * 0.6, t + lengte * 0.4)
      g.gain.linearRampToValueAtTime(0, t + lengte)
      t += lengte + (Math.random() < 0.25 ? 0.25 + Math.random() * 0.4 : 0.02)
    }
    bron.connect(formant)
    formant.connect(g)
    g.connect(totaal)
    bron.start(t0)
    bron.stop(t0 + duur + 0.1)
  }
}

function meeuw(uit, t0, toonhoogte, volume) {
  const osc = ctx.createOscillator()
  osc.type = 'sawtooth'
  const f = osc.frequency
  f.setValueAtTime(1450 * toonhoogte, t0)
  f.exponentialRampToValueAtTime(1150 * toonhoogte, t0 + 0.07)
  f.exponentialRampToValueAtTime(1350 * toonhoogte, t0 + 0.16)
  f.exponentialRampToValueAtTime(780 * toonhoogte, t0 + 0.34)
  const vibrato = ctx.createOscillator()
  vibrato.frequency.value = 17
  const vibratoDiepte = versterker(28)
  vibrato.connect(vibratoDiepte)
  vibratoDiepte.connect(f)
  const bp = filter('bandpass', 1500, 1.4)
  const g = versterker(0)
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.linearRampToValueAtTime(volume, t0 + 0.025)
  g.gain.setValueAtTime(volume, t0 + 0.22)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.38)
  osc.connect(bp)
  bp.connect(g)
  g.connect(uit)
  osc.start(t0)
  vibrato.start(t0)
  osc.stop(t0 + 0.42)
  vibrato.stop(t0 + 0.42)
}

function druppel(uit, t0, volume) {
  const osc = ctx.createOscillator()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(650 + Math.random() * 200, t0)
  osc.frequency.exponentialRampToValueAtTime(1700 + Math.random() * 500, t0 + 0.04)
  const g = versterker(0)
  omhullende(g, t0, volume, 0.09, 0.002)
  osc.connect(g)
  g.connect(uit)
  osc.start(t0)
  osc.stop(t0 + 0.15)
}

// ---------- sfeergeluid (loopt zolang de film speelt) ----------

function startSfeer() {
  if (!klaar() || sfeer) return
  const t = ctx.currentTime
  const uit = versterker(0)
  uit.gain.setValueAtTime(0, t)
  uit.gain.linearRampToValueAtTime(1, t + 1.5)
  uit.connect(master)

  const water = ruisBron('bruin', 4)
  const waterFilter = filter('lowpass', 600, 0.5)
  const waterGain = versterker(0.2)
  const golf = ctx.createOscillator()
  golf.frequency.value = 0.17
  const golfDiepte = versterker(0.09)
  golf.connect(golfDiepte)
  golfDiepte.connect(waterGain.gain)
  water.connect(waterFilter)
  waterFilter.connect(waterGain)
  waterGain.connect(uit)

  const kabbel = ruisBron('wit', 3)
  const kabbelFilter = filter('bandpass', 1300, 1.1)
  const kabbelGain = versterker(0.022)
  const kabbelLfo = ctx.createOscillator()
  kabbelLfo.frequency.value = 0.53
  const kabbelDiepte = versterker(0.018)
  kabbelLfo.connect(kabbelDiepte)
  kabbelDiepte.connect(kabbelGain.gain)
  kabbel.connect(kabbelFilter)
  kabbelFilter.connect(kabbelGain)
  kabbelGain.connect(uit)

  const motor = ctx.createOscillator()
  motor.type = 'sawtooth'
  motor.frequency.value = 52
  const motorFilter = filter('lowpass', 150, 0.8)
  const motorGain = versterker(0.028)
  const puf = ctx.createOscillator()
  puf.frequency.value = 5.2
  const pufDiepte = versterker(0.02)
  puf.connect(pufDiepte)
  pufDiepte.connect(motorGain.gain)
  motor.connect(motorFilter)
  motorFilter.connect(motorGain)
  motorGain.connect(uit)

  const bronnen = [water, golf, kabbel, kabbelLfo, motor, puf]
  bronnen.forEach((b) => b.start(t))
  sfeer = { uit, bronnen }
}

function stopSfeer() {
  if (!sfeer || !ctx) return
  const { uit, bronnen } = sfeer
  sfeer = null
  const t = ctx.currentTime
  uit.gain.cancelScheduledValues(t)
  uit.gain.setValueAtTime(uit.gain.value, t)
  uit.gain.linearRampToValueAtTime(0, t + 0.7)
  bronnen.forEach((b) => {
    try {
      b.stop(t + 0.8)
    } catch {
      // al gestopt
    }
  })
  setTimeout(() => uit.disconnect(), 1200)
}

// ---------- geluiden per plek ----------

const EFFECTEN = {
  water(uit, t) {
    const bron = ruisBron('wit', 1, false)
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.setValueAtTime(3200, t)
    lp.frequency.exponentialRampToValueAtTime(350, t + 0.7)
    const g = versterker(0)
    omhullende(g, t, 0.35, 0.7, 0.01)
    bron.connect(lp)
    lp.connect(g)
    g.connect(uit)
    bron.start(t)
    bron.stop(t + 0.9)
    return 1.2
  },
  klokken(uit, t) {
    const verhoudingen = [0.5, 1, 1.19, 1.5, 2, 2.5, 2.67, 3, 4.07]
    const sterktes = [0.55, 1, 0.55, 0.35, 0.45, 0.2, 0.18, 0.14, 0.08]
    const vervallen = [7, 5, 4, 3.4, 3, 2.2, 2, 1.6, 1.1]
    ;[196, 174.6, 196].forEach((f, i) => {
      const t0 = t + i * 1.9
      bel(uit, t0, f, verhoudingen, sterktes, vervallen, 0.16)
      klop(uit, t0, 2200, 1.5, 0.08, 0.05)
    })
    return 9
  },
  werf(uit, t) {
    let t0 = t + 0.1
    for (let i = 0; i < 5; i++) {
      klop(uit, t0, 260, 4, 0.7, 0.14)
      bons(uit, t0, 110, 70, 0.5, 0.16)
      t0 += 0.35 + Math.random() * 0.45
    }
    EFFECTEN.water(uit, t0 + 0.2)
    return t0 - t + 1.3
  },
  cafe(uit, t) {
    geroezemoes(uit, t, 3.6, 5, 0.1)
    ;[0.4, 1.05, 1.2, 2.3].forEach((d) => {
      bel(uit, t + d, 2600 + Math.random() * 700, [1, 2.32, 4.25], [1, 0.45, 0.2], [0.5, 0.33, 0.18], 0.05)
    })
    return 3.8
  },
  markt(uit, t) {
    geroezemoes(uit, t, 5, 8, 0.13)
    return 5.2
  },
  paard(uit, t) {
    for (let i = 0; i < 7; i++) {
      const t0 = t + i * 0.42
      klop(uit, t0, 1500 + Math.random() * 400, 2.5, 0.4, 0.05)
      bons(uit, t0, 140, 70, 0.22, 0.06)
      klop(uit, t0 + 0.16, 1300 + Math.random() * 400, 2.5, 0.32, 0.05)
      bons(uit, t0 + 0.16, 130, 65, 0.18, 0.06)
    }
    ;[3.2, 3.45].forEach((d) => bel(uit, t + d, 1320, [1, 2.76, 5.4], [1, 0.4, 0.15], [1.4, 0.8, 0.45], 0.09))
    return 5
  },
  meeuwen(uit, t) {
    geroezemoes(uit, t, 3.5, 4, 0.05)
    ;[0, 0.42, 0.8].forEach((d) => meeuw(uit, t + 0.2 + d, 1, 0.05))
    ;[0, 0.4].forEach((d) => meeuw(uit, t + 1.9 + d, 0.88, 0.04))
    return 3.6
  },
  handbel(uit, t) {
    for (let i = 0; i < 10; i++) {
      bel(uit, t + i * 0.15, i % 2 ? 1690 : 1640, [1, 2.4, 3.9, 5.4], [1, 0.5, 0.25, 0.12], [0.6, 0.4, 0.28, 0.18], 0.06)
    }
    return 2.4
  },
  tunnel(uit, t) {
    const vertraging = ctx.createDelay(1)
    vertraging.delayTime.value = 0.23
    const terugkoppeling = versterker(0.5)
    const demping = filter('lowpass', 1800, 0.7)
    vertraging.connect(demping)
    demping.connect(terugkoppeling)
    terugkoppeling.connect(vertraging)
    vertraging.connect(uit)
    const droog = versterker(1)
    droog.connect(uit)
    droog.connect(vertraging)
    ;[0.2, 0.9, 1.5, 2.6, 3.1].forEach((d) => druppel(droog, t + d, 0.22))
    const dreun = ruisBron('bruin', 4)
    const dreunFilter = filter('lowpass', 120, 0.7)
    const dreunGain = versterker(0)
    dreunGain.gain.setValueAtTime(0, t)
    dreunGain.gain.linearRampToValueAtTime(0.25, t + 1)
    dreunGain.gain.linearRampToValueAtTime(0, t + 4)
    dreun.connect(dreunFilter)
    dreunFilter.connect(dreunGain)
    dreunGain.connect(uit)
    dreun.start(t)
    dreun.stop(t + 4.2)
    setTimeout(() => {
      terugkoppeling.disconnect()
      vertraging.disconnect()
    }, 7000)
    return 5.5
  },
}

function speel(soort) {
  if (!klaar() || !soort || soort === 'geen' || !EFFECTEN[soort]) return
  stopEffect()
  const t = ctx.currentTime + 0.03
  const uit = versterker(1)
  uit.connect(master)
  const duur = EFFECTEN[soort](uit, t)
  const effect = { uit }
  huidigEffect = effect
  setTimeout(() => {
    if (huidigEffect === effect) huidigEffect = null
    uit.disconnect()
  }, (duur + 1.5) * 1000)
}

function stopEffect() {
  if (!huidigEffect || !ctx) return
  const { uit } = huidigEffect
  huidigEffect = null
  const t = ctx.currentTime
  uit.gain.cancelScheduledValues(t)
  uit.gain.setValueAtTime(uit.gain.value, t)
  uit.gain.linearRampToValueAtTime(0, t + 0.25)
}

function tik() {
  if (!klaar()) return
  const t = ctx.currentTime
  const osc = ctx.createOscillator()
  osc.frequency.setValueAtTime(1100, t)
  osc.frequency.exponentialRampToValueAtTime(700, t + 0.06)
  const g = versterker(0)
  omhullende(g, t, 0.07, 0.07, 0.002)
  osc.connect(g)
  g.connect(master)
  osc.start(t)
  osc.stop(t + 0.1)
}

/** 'Woesj' tijdens het vooruit- of terugvaren. */
function woesj(vooruit = true, duur = 1) {
  if (!klaar()) return
  const t = ctx.currentTime
  const bron = ruisBron('wit', 2, true)
  const bp = ctx.createBiquadFilter()
  bp.type = 'bandpass'
  bp.Q.value = 1.6
  bp.frequency.setValueAtTime(vooruit ? 320 : 2400, t)
  bp.frequency.exponentialRampToValueAtTime(vooruit ? 2400 : 320, t + duur)
  const g = versterker(0)
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(0.12, t + duur * 0.35)
  g.gain.linearRampToValueAtTime(0, t + duur)
  bron.connect(bp)
  bp.connect(g)
  g.connect(master)
  bron.start(t)
  bron.stop(t + duur + 0.05)
}

export function useGeluid() {
  return { aan, ontgrendeld, ontgrendel, zetAan, wisselAan, startSfeer, stopSfeer, speel, stopEffect, tik, woesj }
}
