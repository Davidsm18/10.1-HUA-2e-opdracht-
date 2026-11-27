// Vaarroute van de film: middenlijn van de Oudegracht, van net voor de Hamburgerbrug
// tot onder de Stadhuisbrug. Coördinaten [lat, lng] uit OpenStreetMap (© OpenStreetMap-bijdragers).
export const ROUTE = [
  [52.088175, 5.121539],
  [52.088364, 5.121468],
  [52.088402, 5.121454], // Hamburgerbrug
  [52.088439, 5.121441],
  [52.088749, 5.121315],
  [52.088896, 5.121274],
  [52.089053, 5.121227],
  [52.089204, 5.121169], // Gaardbrug
  [52.089293, 5.121127],
  [52.089413, 5.121071],
  [52.089529, 5.121005],
  [52.089645, 5.120916],
  [52.089819, 5.120765],
  [52.090019, 5.120593],
  [52.090328, 5.12042],
  [52.090393, 5.120397], // Maartensbrug
  [52.090691, 5.120275],
  [52.090939, 5.12022], // Kalisbrug
  [52.091017, 5.12019],
  [52.091152, 5.120127],
  [52.091289, 5.120012],
  [52.091365, 5.119929],
  [52.091409, 5.119858], // Stadhuisbrug (zuidkant)
  [52.091646, 5.119462], // Stadhuisbrug (noordkant)
]

// Gebied waarbinnen de kaart blijft (zuidwest, noordoost).
export const KAART_GRENZEN = [
  [52.0866, 5.116],
  [52.0934, 5.125],
]

// Herkenningspunten op de kaart (alleen label, niet klikbaar).
export const HERKENNINGSPUNTEN = [
  { naam: { nl: 'Domtoren', en: 'Dom Tower' }, lat: 52.090609, lng: 5.12132, soort: 'toren' },
  { naam: { nl: 'Stadhuis', en: 'City Hall' }, lat: 52.091998, lng: 5.11961, soort: 'gebouw' },
  { naam: { nl: 'Het Utrechts Archief', en: 'Het Utrechts Archief' }, lat: 52.089056, lng: 5.12284, soort: 'hua' },
]
