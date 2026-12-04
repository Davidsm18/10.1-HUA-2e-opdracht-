# Technisch Ontwerp – Ontmoet de Oudegracht

## 1. Inleiding

**Doel en context.** Dit document beschrijft hoe de webapplicatie *Ontmoet de Oudegracht* en het bijbehorende CMS technisch in elkaar zitten. De applicatie
draait op een groot touchscreen (digibord) in de tentoonstelling van Het Utrechts Archief en is daarnaast online te bekijken.

**Overzicht.** Achtereenvolgens: systeemeisen, architectuur, onderdelen, datamodel, synchronisatie film ↔ kaart, interactie, performance,
toegankelijkheid, beveiliging, hosting en onderhoud.

## 2. Systeemeisen

| Onderdeel | Keuze |
| --- | --- |
| Browsers | Laatste versies van Chrome, Edge, Firefox en Safari (desktop, iPad, Android) |
| Digibord | Chrome of Edge in volledig scherm/kioskmodus, liggend of staand, touch |
| Server | Statische hosting op **Hostinger** (Apache) + één klein PHP-script (`/api/hua-beeld`). Werkt ook op Vercel (zelfde functie in Node, `api/`) |
| Database | Supabase (PostgreSQL + Auth + Storage); optioneel: zonder database draait de app op de standaardinhoud |
| Ontwikkelen | Node.js 18+, `npm install`, `npm run dev` |

## 3. Architectuur

```mermaid
flowchart LR
  subgraph Browser [Browser / digibord]
    App[Vue 3-app\nvaartocht]:::app
    CMS[Vue 3-app\nCMS op /cms]:::app
  end
  subgraph Hostinger [Hostinger webhosting]
    Static[(Statische bestanden\nfilm, kaart, logo's, JS/CSS)]
    API[/api/hua-beeld\nPHP-script/]
  end
  Supa[(Supabase\nPostgres + Auth + Storage)]
  IIIF[(Beeldbank HUA\nIIIF-afbeeldingen)]
  HUA[hetutrechtsarchief.nl]

  App -- laadt --> Static
  App -- leest punten/instellingen --> Supa
  App -- laadt foto's --> IIIF
  CMS -- inloggen + opslaan --> Supa
  CMS -- archieflink omzetten --> API
  API -- haalt beeldpagina op --> HUA
  classDef app fill:#247065,color:#fff
```

- **Frontend:** Vue 3 (Composition API) met Vite als bouwtool. Pinia voor gedeelde toestand, Vue Router voor de pagina’s (`/`, `/cms/...`).
- **Kaart:** Leaflet met een eigen basiskaart (GeoJSON) die met `scripts/maak-kaart.mjs` uit OpenStreetMap-data is gemaakt. Daardoor zijn er geen externe
  kaarttegels nodig en past de kaart bij de huisstijl.
- **Afbeeldingen:** rechtstreeks uit de beeldbank van HUA via IIIF (`images.memorix.nl/utr/iiif/{id}/full/!{w},{h}/0/default.jpg`), in het formaat dat nodig is
  (thumbnail of groot).
- **Geluid:** gemaakt met de Web Audio API (geen geluidsbestanden, geen muziek).
- **Backend:** Supabase (database, inloggen, opslag) + één klein serverscript (PHP op Hostinger, Node op Vercel/lokaal) dat een archieflink omzet naar beeld-ID en gegevens (alleen voor
  hetutrechtsarchief.nl, dus geen open proxy).

## 4. Onderdelen (componenten)

| Bestand | Taak |
| --- | --- |
| `views/HomeView.vue` | Indeling van de vaartocht, wachtstand, aankondigingen voor schermlezers, inactiviteit-reset |
| `components/app/VideoSpeler.vue` | Film, tikken = afspelen/pauze, vegen = vooruit/terug, pijlen naar vorige/volgende plek, laad- en foutmeldingen |
| `components/app/RouteBalk.vue` | Mini-map onder de film: haltes, bootje, slepen over de lijn (slider, toetsenbord-bedienbaar) |
| `components/app/KaartPaneel.vue` | Kaart die live meeloopt; punten en route aantikken om erheen te varen |
| `components/app/InfoPaneel.vue` | Tekst, kijkvraag, archiefbeelden; blijft even staan als iemand erin leest |
| `components/app/Lightbox.vue` | Archiefbeeld groot met bijschrift, maker, catalogusnummer; vegen voor volgende |
| `components/app/IntroPopup.vue`, `ColofonPopup.vue` | Uitleg bij de start, colofon |
| `components/app/Bediening.vue` | Grote knoppen: afspelen, geluid, uitleg, colofon, taal, volledig scherm |
| `components/layout/HeaderNav.vue`, `SiteFooter.vue` | Header en footer in HUA-stijl (uit 6.1); zoeken in de punten; kioskmodus |
| `components/cms/*`, `views/cms/*` | CMS: dashboard, punt bewerken (film, kaart, foto’s, geluid), boot afstellen, instellingen |
| `stores/content.js` | Inhoud laden en opslaan (Supabase of browseropslag in demo-modus), import/export |
| `stores/speler.js` | Gedeelde filmtijd, afspelen, ‘varen naar’-animatie |
| `composables/useRouteWiskunde.js` | Afstanden langs de route, positie op tijd en tijd op positie |
| `composables/useGeluid.js` | Sfeergeluid en geluiden per plek |

## 5. Datamodel

**Punt** (`og_punten`)

| Veld | Type | Betekenis |
| --- | --- | --- |
| `id` | text | Unieke sleutel |
| `code` | text | Label op kaart en routebalk (1, 1a, 2…) |
| `volgorde` | int | Volgorde in het CMS |
| `type` | text | `brug`, `plek` of `start` |
| `actief` | bool | Zichtbaar in de app |
| `titel`, `tekst`, `kijkvraag` | jsonb | `{ "nl": "…", "en": "…" }` |
| `lat`, `lng` | float | Plek op de kaart. **Bepaalt ook het moment in de film** (zie §6) |
| `voorloop` | real | Informatie zoveel seconden vóór aankomst van de boot tonen (leeg = standaard: brug 10 s, plek 3 s) |
| `geluid` | text | Geluid bij aankomst (klokken, meeuwen, handbel…) |
| `afbeeldingen` | jsonb | Lijst `{ uuid \| url, bijschrift {nl,en}, maker, catalogusnummer, beschrijving, link }` |

**Instellingen** (`og_instellingen`, één rij): adres van de film, wachttijd digibord, ijkpunten (zie §6), teksten van uitleg en colofon, makers.

**Beheerders** (`og_beheerders`): e-mailadressen die mogen wijzigen.

## 6. Synchronisatie film ↔ kaart (dataflow)

1. De vaarroute is de middenlijn van de Oudegracht (OpenStreetMap), van net voor de Hamburgerbrug tot onder de Stadhuisbrug.
2. **IJkpunten** koppelen een moment in de film aan een plek: *Hamburgerbrug 0:06,5 · Gaardbrug 0:56 · Maartensbrug 1:46,5 · Kalisbrug 2:09 · Stadhuisbrug 2:34*.
   Deze tijden zijn bepaald door de film beeld voor beeld te bekijken en de bruggen te vergelijken met archieffoto’s.
3. Elk ijkpunt wordt geprojecteerd op de route (afstand in meters). Tussen twee ijkpunten wordt lineair geïnterpoleerd: *tijd → afstand → positie + rijrichting*.
4. De filmtijd wordt elke frame (requestAnimationFrame) uitgelezen; kaart, routebalk en infopaneel reageren daarop via de Pinia-store.
5. **Hotspots volgen uit hun plek.** Elke hotspot wordt op de route geprojecteerd en omgerekend naar het moment waarop de boot er is (`tAankomst`).
   De informatie verschijnt `voorloop` seconden eerder (`tVanaf`); het actieve punt is het laatste punt waarvan `tVanaf` is bereikt. In het infopaneel staat
   ‘Je vaart naar …’ zolang de boot er nog niet is en ‘Je vaart nu langs …’ als hij er is. Zo kunnen kaart, film en informatie nooit uit elkaar lopen.
   *(Eerste versie gebruikte vaste tijdvakken per punt; bij het testen bleek de boot dan 30–45 m vóór de aangetikte hotspot te stoppen. Nu 12–19 px, dus óp de hotspot.)*
6. Omgekeerd: tikt een bezoeker op de route, dan wordt de plek geprojecteerd op de route en omgerekend naar een filmtijd.
7. **Varen naar:** tik op een hotspot → de film spoelt in ±1 seconde met een easing-animatie naar `tAankomst` − 3 s (brug) of − 1 s (plek) (`fastSeek` waar
   mogelijk), de boot vaart mee en komt op de hotspot uit, daarna speelt de film verder.
8. De film start **niet** vanzelf (ook niet bij herladen of op het digibord), maar pas na ‘Start de vaartocht’ of een tik op de film. Hij staat op **herhalen** (`loop`); aan het eind begint de vaart opnieuw.

```mermaid
sequenceDiagram
  participant B as Bezoeker
  participant K as Kaart
  participant S as Speler-store
  participant V as Video
  B->>K: tikt op punt 2 (Maartensbrug)
  K->>S: vaarNaar(1:30)
  loop ±1 seconde
    S->>V: currentTime = tussenstap
    S-->>K: tijd → positie boot
  end
  S->>V: play()
  V-->>S: tijd (elke frame)
  S-->>K: boot + gevaren stuk
```

## 7. Interactie

- **Indeling:** boven de film een titelbalk (titel van de app + ‘1929 · nu in beeld’), boven de kaart een titelbalk met uitleg en de knop *Kaart groot*.
  In de film en de kaart zelf staat geen tekst, alleen de bediening (pijlen, zoomen).
- **Film:** start pas na ‘Start de vaartocht’ of een tik op de film (melding ‘Tik op de film om de vaartocht te starten’) en herhaalt; er zijn geen afspeelknoppen. **Tikken op de film** pauzeert (met de melding ‘Gepauzeerd – tik op de film om verder
  te varen’) en laat weer verder varen; dit is nodig voor WCAG 2.2.2. **Vegen:** vooruit of terug varen (hele breedte = 45 s). **Pijlen:** vorige/volgende plek.
- **Routebalk:** haltes aantikken of over de lijn slepen; toetsenbord: pijltjes, PageUp/PageDown, Home/End.
- **Kaart:** punten en route aantikken; knijpen/slepen om te zoomen en schuiven; knoppen *Hele route* en *Volg de boot*. **Kaart groot:** de kaart vult de
  hele app (hele route in beeld, verder uit te zoomen) en de film staat klein in de hoek; tik op de kleine film of op *Kaart klein* om terug te gaan.
- **Taal:** via de header (bij volledig scherm, als de header niet zichtbaar is, staat de taalknop in de bedieningsbalk).
- **Infopaneel:** blijft 15 s op dezelfde plek staan als iemand erin leest of tikt (met knop *Nu in de film*).
- **Fotoviewer:** de film pauzeert even; vegen of pijlen voor de volgende foto.
- **Digibord (`?kiosk=1`):** wachtstand met spelende film; eerste aanraking opent de uitleg; na een instelbare tijd zonder aanraking (standaard 90 s) terug naar
  het begin. Links naar buiten zijn verborgen.

## 8. Performance

- Code-splitting: CMS-pagina’s worden pas geladen als ze nodig zijn; grote bibliotheken (Vue, Leaflet, Supabase) als losse bestanden voor caching.
- Basiskaart ±140 kB (gzip), getekend op een canvas. Foto’s via IIIF precies in het benodigde formaat, lazy loading.
- De film (51 MB, 768×576) staat bij de app zelf; `preload="auto"` op het digibord.
- Build (`npm run build`): JavaScript ±180 kB gzip in totaal, CSS ±16 kB gzip.

## 9. Toegankelijkheid (WCAG 2.1 AA)

| Richtlijn | Uitwerking |
| --- | --- |
| 1.1.1 Niet-tekstuele content | Alt-teksten bij foto’s (archiefbeschrijving), labels bij icoonknoppen |
| 1.2 Media | De film is stil (geen dialoog); de informatie staat als tekst in het infopaneel |
| 1.3.1 Info en relaties | Koppen, lijsten, labels bij formulieren, `role="slider"` voor de routebalk |
| 1.4.3 Contrast | HUA-rood #d72f19 op wit 4,9:1, groen #247065 op wit 5,9:1, tekst #333 |
| 1.4.4 / 1.4.10 Tekst vergroten, reflow | Relatieve eenheden, layout schuift onder elkaar op smalle schermen |
| 2.1.1 Toetsenbord | Alles met toetsenbord bedienbaar, zichtbare focus, focus blijft in pop-ups (Escape sluit) |
| 2.2.2 Pauzeren | De film start niet vanzelf en is te pauzeren door erop te tikken (of spatiebalk); geluid is uit te zetten |
| 2.3 / 2.3.3 Beweging | `prefers-reduced-motion`: geen animaties en geen ‘varen’-animatie |
| 2.4.1 Blokken overslaan | Skiplink ‘Direct naar de vaartocht’ |
| 2.5.5 / 2.5.8 Doelgrootte | Knoppen ≥ 44 px (op het digibord groter) |
| 3.1.1 / 3.1.2 Taal | `lang` op de pagina wisselt mee (nl/en) |
| 4.1.3 Statusberichten | `aria-live`: ‘Je vaart nu langs …’ |

## 10. Beveiliging

- **Row Level Security** in Supabase: iedereen mag lezen, alleen e-mailadressen in `og_beheerders` mogen schrijven (ook voor geüploade bestanden).
- **CMS-routes** zijn afgeschermd (router-guard + inloggen via Supabase Auth). Demo-modus alleen als er geen database is gekoppeld.
- **Serverfunctie** accepteert alleen links van hetutrechtsarchief.nl (geen open proxy), met time-out.
- **Invoer:** Vue escapet alle tekst; in kaartlabels wordt HTML ge-escaped. Uploads: alleen afbeeldingen, max. 15 MB, worden verkleind.
- **HTTP-headers** (`public/.htaccess` op Hostinger, `vercel.json` op Vercel): `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`.

## 11. Hosting, onderhoud en uitbreiden

- Hosting op Hostinger: `npm run build` maakt de map `dist/`, die wordt naar `public_html` geüpload (zie [hostinger-online-zetten.md](hostinger-online-zetten.md)).
  `public/.htaccess` zorgt dat adressen als `/cms` werken, dwingt https af en zet de beveiligingsheaders. De app kan ook zonder aanpassingen op Vercel.
- Inhoud wijzigen kan volledig in het CMS (punten, teksten, tijden, foto’s, geluid, film-adres, wachttijd). Reservekopie via *Download inhoud (JSON)*.
- Langere film (tot de Bezembrug)? Route verlengen in `src/data/route.js`, ijkpunten en punten toevoegen in het CMS.
- Kaart opnieuw maken: `npm run kaart`.
