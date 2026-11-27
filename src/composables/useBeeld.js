// Afbeeldingen uit de beeldbank van Het Utrechts Archief worden via IIIF opgehaald,
// zodat we precies het formaat laden dat nodig is. Geüploade foto's hebben een gewone url.
const IIIF = 'https://images.memorix.nl/utr/iiif/'

export function beeldUrl(afb, max = 800) {
  if (!afb) return ''
  if (afb.uuid) return `${IIIF}${afb.uuid}/full/!${max},${max}/0/default.jpg`
  return afb.url || ''
}

export function beeldSrcset(afb, maten = [480, 960, 1600]) {
  if (!afb?.uuid) return undefined
  return maten.map((m) => `${beeldUrl(afb, m)} ${m}w`).join(', ')
}

export function tekst(veld, taal) {
  if (!veld) return ''
  if (typeof veld === 'string') return veld
  return veld[taal] || veld.nl || veld.en || ''
}

export function mmss(seconden) {
  const s = Math.max(0, Math.round(Number(seconden) || 0))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}
