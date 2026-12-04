# Ontmoet de Oudegracht

Interactieve webapplicatie voor de tentoonstelling **‘Ontmoet de Oudegracht’** van Het Utrechts Archief (maart 2027, 900 jaar Oudegracht).
Schoolproject module 10.1 / 6.1 Webdevelopment, Grafisch Lyceum Utrecht (2026-2027).

**Team:** de DSM – DavidSM (werkt alleen)
**Online:** <https://timely-khaki-rail-55.hostingersite.com> (CMS: <https://timely-khaki-rail-55.hostingersite.com/cms>, digibord: <https://timely-khaki-rail-55.hostingersite.com/?kiosk=1>) · **Repository:** <https://github.com/Davidsm18/10.1-HUA-2e-opdracht->

Bezoekers varen mee met een film uit 1929 (Polygoon, *Een vaart door de Utrechtsche grachten*). Naast de film loopt een kaart live mee:
een bootje vaart over de Oudegracht van de Hamburgerbrug/Gaardbrug tot onder de Stadhuisbrug. Bij elke brug en plek verschijnen tekst,
een kijkvraag voor kinderen en oude foto's en tekeningen uit de beeldbank van Het Utrechts Archief.

## Wat kan de app?

| Eis of wens uit de opdracht | Hoe het is opgelost |
| --- | --- |
| Video in beeld, informatie bij punten langs de gracht | Film links (start na ‘Start de vaartocht’ of een tik op de film, en herhaalt), infopaneel rechts verandert vanzelf per brug/plek |
| Interactieve kaart naast de video die live meeloopt | Eigen kaart (OpenStreetMap-data in HUA-stijl); boot vaart mee, gevaren stuk kleurt rood, kaart volgt de boot; knop ‘Kaart groot’ |
| Info op basis van waar je vaart | De plek van elke hotspot bepaalt wanneer de informatie verschijnt (‘Je vaart naar …’ / ‘Je vaart nu langs …’) |
| Punten op de kaart aanklikken om erheen te ‘varen’ (vooruit of terug) | Tik op een hotspot of op de route: de film spoelt zichtbaar vooruit/terug en de boot komt precies op de hotspot uit |
| Groot digibord met touch, geen hover | Grote knoppen, vegen over de film, pijlen aan de zijkant, geen mouseover nodig |
| Doelgroep families | Korte teksten, kijkvragen voor kinderen, geluiden, foto's groot te bekijken |
| Logo HUA + knop met colofon | Logo in header en bedieningsbalk; knop ‘Over deze app’ |
| Taal instellen (wens) | Nederlands / Engels, overal in de app |
| Huisstijl | Kleuren, logo en lettertype van hetutrechtsarchief.nl; header en footer van de HUA-site |
| Geluid (geen muziek) | Water en bootje + per plek een geluid (klokken, meeuwen, handbel, paard en tram…), aan/uit-knop |
| Toegankelijkheid (overheid) | WCAG 2.1 AA als uitgangspunt: toetsenbord, schermlezer, contrast, ‘minder beweging’ |
| Uitleg bij de start, wegklikbaar | Uitleg-pop-up; op het digibord eerst een wachtstand die van afstand uitnodigt |
| Mini-map / waar ben je | Routebalk onder de film met alle haltes en het bootje |
| Beheer zonder technische kennis (CMS) | CMS op `/cms`: punten, teksten, tijden, kaartplek, foto's, geluid, instellingen |

## Opleverdocumenten

| Onderdeel | Bestand |
| --- | --- |
| Debriefing | [docs/debriefing.md](docs/debriefing.md) |
| Technisch ontwerp | [docs/technisch-ontwerp.md](docs/technisch-ontwerp.md) |
| Plan van aanpak | [docs/plan-van-aanpak.md](docs/plan-van-aanpak.md) |
| Planning | [docs/planning.md](docs/planning.md) |
| Offerte | [docs/offerte.md](docs/offerte.md) |
| Logboek | [docs/logboek.md](docs/logboek.md) + de commits |
| Testrapport | [docs/testrapport.md](docs/testrapport.md) |
| Handleiding CMS | [docs/handleiding-cms.md](docs/handleiding-cms.md) |
| Demonstratievideo | [docs/demo/demonstratievideo.mp4](docs/demo/demonstratievideo.mp4) (website + CMS, 2:55) |

## Starten (op je eigen computer)

Nodig: [Node.js](https://nodejs.org) 18 of nieuwer.

```bash
npm install      # eenmalig
npm run dev      # start op http://localhost:5173
npm run build    # maakt de online-versie in de map dist/
```

- App: <http://localhost:5173>
- Digibord (kioskmodus): <http://localhost:5173/?kiosk=1> (terug naar normaal: `?kiosk=0`)
- CMS: <http://localhost:5173/cms>
  - Zonder database draait het CMS in **demo-modus** (inloggen met `admin@hua.nl` / `admin123`, wijzigingen alleen in je eigen browser).
  - Met Supabase: vul `VITE_SUPABASE_URL` en `VITE_SUPABASE_ANON_KEY` in `.env.local` (zie `.env.example`) en voer `supabase/setup.sql` uit in het Supabase-dashboard.

Online zetten op Hostinger: `npm run build` en de inhoud van `dist/` uploaden naar `public_html`.

De film staat in `public/video/oudegracht-1929.mp4` (fragment uit de collectie van Het Utrechts Archief, aangeleverd via de opdracht).

## Mappen

```
├── README.md
├── docs/                    documentatie (debriefing, PvA, planning, TO, offerte, testrapport, logboek, handleidingen)
├── src/                     broncode (Vue 3)
│   ├── components/app/      onderdelen van de vaartocht (film, kaart, routebalk, info, pop-ups)
│   ├── components/cms/      onderdelen van het CMS
│   ├── components/layout/   header en footer (overgenomen uit het 6.1-project, HUA-stijl)
│   ├── composables/         herbruikbare logica (routeberekening, geluid, kaart, beelden, upload)
│   ├── data/                standaardinhoud (punten, teksten, tijden) en de vaarroute
│   ├── i18n/                vertalingen NL/EN
│   ├── stores/              gedeelde toestand (Pinia): inhoud, speler, taal, interface, inloggen
│   └── views/               pagina's (app en CMS)
├── public/                  film, kaartdata, logo's
├── api/                     serverfunctie die een archieflink omzet naar foto + gegevens (Node: Vercel en npm run dev)
├── public/.htaccess         instellingen voor Hostinger (adressen, https, headers)
├── public/api/hua-beeld.php dezelfde serverfunctie in PHP, voor Hostinger
├── scripts/maak-kaart.mjs   maakt de kaart uit OpenStreetMap-data
└── supabase/setup.sql       database-opzet (tabellen + beveiliging)
```

## Techniek

Vue 3 + Vite, Pinia, Vue Router, Leaflet (kaart), Web Audio API (geluid), Supabase (database, inloggen en opslag; optioneel), Hostinger (hosting; werkt ook op Vercel).
Zie [docs/technisch-ontwerp.md](docs/technisch-ontwerp.md).

## Bronnen en rechten

- Film: *Een vaart door de Utrechtsche grachten*, Polygoon Film Haarlem (1929), collectie Het Utrechts Archief.
- Foto's en tekeningen: beeldbank Het Utrechts Archief (maker en catalogusnummer staan bij elke afbeelding).
- Teksten bij de punten: ‘Bronmateriaal en info’, Het Utrechts Archief.
- Kaart: © OpenStreetMap-bijdragers (ODbL).
- Header en footer: gebaseerd op hetutrechtsarchief.nl (overgenomen uit het eigen 6.1-project).
