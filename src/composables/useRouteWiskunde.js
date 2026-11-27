// Rekenwerk voor de vaarroute: afstanden langs de gracht, positie van de boot op een
// bepaald moment in de film en het omgekeerde (welk moment hoort bij een plek op de route).
import { ROUTE } from '@/data/route'

const R = 6371000
const RAD = Math.PI / 180
const LAT0 = ROUTE[0][0] * RAD
const KX = R * Math.cos(LAT0) * RAD // meter per graad lengte
const KY = R * RAD // meter per graad breedte

const naarXY = ([lat, lng]) => [lng * KX, lat * KY]
const naarLatLng = ([x, y]) => [y / KY, x / KX]

const XY = ROUTE.map(naarXY)
const CUM = [0]
for (let i = 1; i < XY.length; i++) {
  CUM.push(CUM[i - 1] + Math.hypot(XY[i][0] - XY[i - 1][0], XY[i][1] - XY[i - 1][1]))
}

export const ROUTE_LENGTE = CUM[CUM.length - 1]

/** Projecteer een punt op de route: afstand langs de route (s) en afstand tot de route (meter). */
export function projecteer(lat, lng) {
  const [px, py] = naarXY([lat, lng])
  let beste = { s: 0, afstand: Infinity }
  for (let i = 0; i < XY.length - 1; i++) {
    const [ax, ay] = XY[i]
    const [bx, by] = XY[i + 1]
    const dx = bx - ax
    const dy = by - ay
    const len2 = dx * dx + dy * dy || 1
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2))
    const qx = ax + t * dx
    const qy = ay + t * dy
    const afstand = Math.hypot(px - qx, py - qy)
    if (afstand < beste.afstand) beste = { s: CUM[i] + t * Math.sqrt(len2), afstand }
  }
  return beste
}

function segmentBij(s) {
  let i = 0
  while (i < CUM.length - 2 && CUM[i + 1] < s) i++
  return i
}

/** Positie en rijrichting (graden, 0 = noord, met de klok mee) op afstand s langs de route. */
export function puntOpAfstand(s) {
  const sc = Math.max(0, Math.min(ROUTE_LENGTE, s))
  const i = segmentBij(sc)
  const seg = CUM[i + 1] - CUM[i] || 1
  const t = (sc - CUM[i]) / seg
  const [ax, ay] = XY[i]
  const [bx, by] = XY[i + 1]
  const [lat, lng] = naarLatLng([ax + (bx - ax) * t, ay + (by - ay) * t])
  const hoek = (Math.atan2(bx - ax, by - ay) / RAD + 360) % 360
  return { lat, lng, hoek }
}

/** Lijst coördinaten van het begin van de route tot afstand s (voor het 'gevaren' stuk). */
export function routeTot(s) {
  const sc = Math.max(0, Math.min(ROUTE_LENGTE, s))
  const i = segmentBij(sc)
  const punt = puntOpAfstand(sc)
  return [...ROUTE.slice(0, i + 1), [punt.lat, punt.lng]]
}

/** Zet ijkpunten {t, lat, lng} om naar een oplopende tijdlijn [{t, s}]. */
export function maakTijdlijn(ijkpunten = []) {
  const lijn = ijkpunten
    .filter((p) => Number.isFinite(Number(p.t)) && Number.isFinite(Number(p.lat)) && Number.isFinite(Number(p.lng)))
    .map((p) => ({ t: Number(p.t), s: projecteer(Number(p.lat), Number(p.lng)).s }))
    .sort((a, b) => a.t - b.t)
  // Zorg dat de afstand nooit terugloopt (de boot vaart maar één kant op).
  for (let i = 1; i < lijn.length; i++) lijn[i].s = Math.max(lijn[i].s, lijn[i - 1].s)
  return lijn.length ? lijn : [{ t: 0, s: 0 }, { t: 180, s: ROUTE_LENGTE }]
}

/** Afstand langs de route op tijdstip t (lineair tussen de ijkpunten). */
export function afstandOpTijd(tijdlijn, t) {
  if (t <= tijdlijn[0].t) return tijdlijn[0].s
  for (let i = 0; i < tijdlijn.length - 1; i++) {
    const a = tijdlijn[i]
    const b = tijdlijn[i + 1]
    if (t <= b.t) return a.s + (b.s - a.s) * ((t - a.t) / (b.t - a.t || 1))
  }
  return tijdlijn[tijdlijn.length - 1].s
}

/** Tijdstip in de film waarop de boot op afstand s is. */
export function tijdOpAfstand(tijdlijn, s) {
  if (s <= tijdlijn[0].s) return tijdlijn[0].t
  for (let i = 0; i < tijdlijn.length - 1; i++) {
    const a = tijdlijn[i]
    const b = tijdlijn[i + 1]
    if (s <= b.s) return b.s === a.s ? a.t : a.t + (b.t - a.t) * ((s - a.s) / (b.s - a.s))
  }
  return tijdlijn[tijdlijn.length - 1].t
}

export function positieOpTijd(tijdlijn, t) {
  return puntOpAfstand(afstandOpTijd(tijdlijn, t))
}
