// Leaflet-kaart in HUA-stijl, getekend uit eigen OpenStreetMap-data (public/kaart/oudegracht.geojson).
// Geen externe kaarttegels nodig: werkt snel en ook als het internet hapert.
import L from 'leaflet'
import { ROUTE, KAART_GRENZEN } from '@/data/route'

// Bekend probleem in Leaflet: na het opruimen van een kaart kan de canvas-tekenaar nog één keer
// proberen te tekenen (‘Cannot read properties of undefined (reading 'save')’). Dan niets doen.
if (!L.Canvas.prototype._veiligGemaakt) {
  const tekenOpnieuw = L.Canvas.prototype._redraw
  L.Canvas.prototype._redraw = function (...args) {
    if (!this._ctx || !this._map) {
      this._redrawRequest = null
      return undefined
    }
    return tekenOpnieuw.apply(this, args)
  }
  L.Canvas.prototype._veiligGemaakt = true
}

let geojsonBelofte = null

export function laadBasiskaart() {
  if (!geojsonBelofte) {
    geojsonBelofte = fetch('/kaart/oudegracht.geojson').then((r) => {
      if (!r.ok) throw new Error(`Kaart laden mislukt (${r.status})`)
      return r.json()
    })
    geojsonBelofte.catch(() => {
      geojsonBelofte = null
    })
  }
  return geojsonBelofte
}

const STIJL = {
  groen: { stroke: false, fillColor: '#dbe5cb', fillOpacity: 1 },
  water: { color: '#6fa69e', weight: 1, fillColor: '#9fcbc4', fillOpacity: 1 },
  plein: { stroke: false, fillColor: '#efe8da', fillOpacity: 1 },
  pad: { color: '#ffffff', weight: 1.5, opacity: 0.85 },
  weg: { color: '#ffffff', weight: 4, opacity: 1, lineCap: 'round', lineJoin: 'round' },
  gebouw: { color: '#c9bba2', weight: 0.6, fillColor: '#e3d8c4', fillOpacity: 1 },
}

const STRAATNAMEN = [
  { naam: 'Oudegracht', lat: 52.08865, lng: 5.12178, klasse: 'kaart-label--water' },
  { naam: 'Oudegracht', lat: 52.09125, lng: 5.11975, klasse: 'kaart-label--water' },
  { naam: 'Lijnmarkt', lat: 52.08975, lng: 5.12037 },
  { naam: 'Vismarkt', lat: 52.09105, lng: 5.12052 },
  { naam: 'Zoutmarkt', lat: 52.09055, lng: 5.11999 },
  { naam: 'Donkere Gaard', lat: 52.08944, lng: 5.12148 },
  { naam: 'Domplein', lat: 52.09083, lng: 5.12235 },
]

export function routeGrenzen() {
  return L.latLngBounds(ROUTE)
}

/** Maak een Leaflet-kaart met basislaag, straatnamen en vaste instellingen. */
export function maakKaart(el, opties = {}) {
  const kaart = L.map(el, {
    zoomControl: false,
    attributionControl: true,
    minZoom: 15.5,
    maxZoom: 19.5,
    zoomSnap: 0.25,
    zoomDelta: 0.5,
    maxBounds: L.latLngBounds(KAART_GRENZEN).pad(0.05),
    maxBoundsViscosity: 0.9,
    bounceAtZoomLimits: false,
    ...opties,
  })
  kaart.attributionControl.setPrefix(false)
  kaart.attributionControl.addAttribution('Kaartdata © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>-bijdragers')
  kaart.fitBounds(routeGrenzen(), { padding: [24, 24] })

  let opgeruimd = false
  kaart.on('unload', () => {
    opgeruimd = true
  })

  const renderer = L.canvas({ padding: 0.4 })
  const basis = laadBasiskaart()
    .then((data) => {
      // De kaart kan al weg zijn (andere pagina) voordat de kaartdata binnen is.
      if (opgeruimd) return null
      const laag = L.geoJSON(data, { renderer, interactive: false, style: (f) => STIJL[f.properties.k] || {} })
      laag.addTo(kaart)
      laag.bringToBack()
      return laag
    })
    .catch(() => null)

  STRAATNAMEN.forEach((s) => {
    L.marker([s.lat, s.lng], {
      icon: L.divIcon({ className: `kaart-label ${s.klasse || ''}`, html: `<span>${s.naam}</span>`, iconSize: null }),
      interactive: false,
      keyboard: false,
    }).addTo(kaart)
  })

  return { kaart, basis }
}

export const BOOT_SVG = `<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true" focusable="false">
  <circle cx="20" cy="20" r="18" fill="rgba(215,47,25,0.18)"/>
  <path d="M20 5 C25 11 26 18 26 24 L26 33 Q20 36 14 33 L14 24 C14 18 15 11 20 5 Z" fill="#d72f19" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/>
  <rect x="17" y="19" width="6" height="7" rx="1.5" fill="#fff"/>
</svg>`
