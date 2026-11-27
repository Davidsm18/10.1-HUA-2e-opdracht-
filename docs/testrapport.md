# Testrapport – Ontmoet de Oudegracht

## 1. Testplan

| Wat | Hoe | Wanneer |
| --- | --- | --- |
| Functionele tests (eisen uit de opdracht) | Testgevallen hieronder, op laptop in Chrome | Tijdens het bouwen |
| Responsive | Telefoon (390×844), staand digibord (1080×1920), liggend digibord (1920×1080), laptop | Tijdens het bouwen |
| Touch | iPad / Android-tablet / touchscreen-laptop, en het digibord bij HUA indien mogelijk | Week 4 |
| Browsers | Chrome, Edge, Firefox, Safari (macOS en iOS) | Week 4 |
| Toegankelijkheid | WCAG-checklist (WebAIM), toetsenbord, VoiceOver/NVDA, contrastcheck | Week 4 |
| Gebruikerstest | 3–5 ‘families’ voeren opdrachten uit (zie §4) | Week 4 |
| Online | W3C-validator, securityheaders.com, PageSpeed/Lighthouse, laadtijd < 4 s | Na online zetten |

## 2. Resultaten functionele tests (27 november 2026, Chrome op macOS, lokaal)

| # | Test | Verwacht | Resultaat |
| --- | --- | --- | --- |
| 1 | App openen | Uitleg-pop-up, film geladen | ✅ |
| 2 | ‘Start de vaartocht’ | Pop-up sluit, film speelt | ✅ |
| 3 | Film speelt | Boot vaart mee op kaart en in routebalk, gevaren stuk rood | ✅ |
| 4 | Punt wisselt tijdens het varen | Infopaneel, label op de film en actief punt op kaart wisselen mee | ✅ |
| 5 | Halte ‘2’ in de routebalk aantikken | Film spoelt zichtbaar vooruit (⏩), boot vaart mee, info Maartensbrug | ✅ |
| 6 | Pijlen links/rechts op de film | Naar vorige/volgende plek | ✅ |
| 7 | Foto aantikken | Fotoviewer groot, met bijschrift, maker, catalogusnummer; ‘1 van 3’ | ✅ (na fix: afbeelding paste eerst niet in het scherm) |
| 8 | Foto aantikken terwijl de film doorspeelt | Infopaneel wisselde onder je vinger | ❌ → opgelost: paneel blijft 15 s staan, knop ‘Nu in de film’; film pauzeert tijdens fotoviewer |
| 9 | Taal naar Engels | Alle teksten Engels, `lang="en"` | ✅ |
| 10 | Colofon | Info over HUA, app, makers en bronnen | ✅ |
| 11 | Kioskmodus `?kiosk=1` | Geen links naar buiten, geen footer, film speelt vanzelf in wachtstand | ✅ (na fix: film startte eerst niet vanzelf) |
| 12 | Eerste aanraking in wachtstand | Uitleg verschijnt, ‘Start’ begint film bij 0:00 | ✅ |
| 13 | Film-bestand ontbreekt | Duidelijke melding in plaats van zwart scherm | ✅ |
| 14 | Zoeken in de header (‘Maartensbrug’) | Resultaat aantikken → vaart erheen | ✅ (na fix: punt met de zoekterm in de titel staat nu bovenaan) |
| 14b | Zoeken op `<script>alert(1)</script>` | Wordt als gewone tekst behandeld, ‘Geen plek gevonden’ | ✅ |
| 15 | Geluiden | Alle 10 geluiden worden zonder fouten opgebouwd (offline gerenderd, piekniveau 0,38) | ✅ (nog met oren testen op het digibord) |
| 16 | CMS inloggen (demo) | Juiste gegevens → dashboard; fout wachtwoord → ‘Onjuist e-mailadres of wachtwoord’ | ✅ |
| 16b | `/cms` openen zonder in te loggen | Doorgestuurd naar het inlogscherm | ✅ |
| 17 | Nieuw punt zonder velden opslaan | Meldingen bij code, titel en plek; niets opgeslagen | ✅ |
| 18 | Nieuw punt invullen en opslaan | Opgeslagen, zichtbaar in lijst en app | ✅ |
| 19 | Punt verwijderen | Bevestiging gevraagd, daarna weg | ✅ |
| 20 | Archieflink plakken (hetutrechtsarchief.nl/beeld/…) | Foto, catalogusnummer, beschrijving en maker automatisch ingevuld | ✅ |
| 21 | Link van een andere website plakken | Melding, niets opgehaald | ✅ |
| 22 | Boot gelijk met film, instellingen | Pagina’s laden, film en kaart zichtbaar | ✅ |
| 23 | Console | Geen foutmeldingen | ✅ (na fix: kaart/video gaven fouten bij wegnavigeren) |
| 24 | Build (`npm run build`) | Zonder fouten | ✅ |

### Tweede ronde (na eigen review van de app)

| # | Test | Verwacht | Resultaat |
| --- | --- | --- | --- |
| 25 | Elke hotspot op de kaart aantikken (alle 9) | Boot komt óp de hotspot uit | ❌ eerste versie: boot stopte 30–45 m (70–100 px) vóór de hotspot, en 1b stond achter de boot → opgelost: het moment in de film volgt nu uit de plek van de hotspot; boot nu 12–19 px van het midden (rondje is 23 px) ✅ |
| 26 | Naderen van een brug | ‘Je vaart naar …’ tot de boot er is, daarna ‘Je vaart nu langs …’ | ✅ |
| 27 | Einde van de film | Film begint vanzelf opnieuw (182 s → 1,7 s, blijft spelen) | ✅ |
| 28 | Tikken op de film | Pauze met melding ‘Gepauzeerd – tik op de film om verder te varen’; nog een tik = verder | ✅ |
| 29 | Bedieningsbalk | Geen afspeelknop en geen tweede taalknop meer (taal via header; bij volledig scherm wel in de balk) | ✅ |
| 30 | Kaart groot | Hele route in beeld, film klein in de hoek, terug via ‘Kaart klein’ of de kleine film | ✅ (na fix: Start-hotspot viel eerst net onder de rand) |
| 31 | Ruimte rond header en footer | Header met gelijke ruimte boven/onder, lucht tussen header, app en footer | ✅ |
| 32 | CMS: ‘Zet de stip op de plek van de boot’ | Stip verplaatst, moment in de film direct uitgerekend | ✅ |

### Derde ronde

| # | Test | Verwacht | Resultaat |
| --- | --- | --- | --- |
| 33 | Namen onder de routebalk | Geen tekst over elkaar | ❌ naam van een actieve plek (‘middeleeuwse werven en werfkelders’) liep over ‘Gaardbrug’ → opgelost: alleen bruggen krijgen een naam, die bij te weinig ruimte naar een tweede regel gaat; plekken worden op een smalle balk kleine stipjes ✅ (laptop, telefoon, digibord) |
| 34 | Titels | Titel van de app en ‘nu in beeld’ bóven de film, titel en uitleg bóven de kaart, geen tekst in film en kaart | ✅ |
| 35 | Ruimte | Meer lucht onder de header en boven de footer | ✅ |

## 3. Checklist ‘Testen’ (uit de module)

| Punt | Status |
| --- | --- |
| Project online gezet | ⏳ nog niet (eerst eigen controle) |
| Responsive: telefoon, tablet, staand en liggend digibord | ✅ in browser gecontroleerd |
| iOS / Android / macOS / Windows | ⏳ macOS ✅, rest nog doen |
| Werken alle links | ✅ header/footer-links naar hetutrechtsarchief.nl; in kioskmodus verborgen |
| Komen alle afbeeldingen in beeld | ✅ 21 archiefbeelden laden via IIIF |
| Formulieren: lege velden, verkeerde input, ‘rare’ tekens, quotes, HTML/script | ✅ CMS valideert verplichte velden; Vue toont invoer als tekst (geen HTML-uitvoering); nieuwsbrief controleert e-mail |
| SEO: title, meta description, afbeeldingen | ✅ title + description + og-tags; foto’s in juist formaat |
| Console zonder fouten of 404’s | ✅ |
| Laadtijd < 4 seconden | ⏳ meten na online zetten |
| Klantdata / privacyverklaring / cookiemelding | ✅ app slaat geen persoonsgegevens op en gebruikt geen tracking-cookies (alleen taalvoorkeur in de browser) |
| Testdata verwijderd | ✅ |
| Gebruiker voor de klant aangemaakt | ⏳ bij koppelen Supabase (zie supabase-koppelen.md) |
| Favicon | ✅ HUA-logo |
| CMS-URL’s afgeschermd | ✅ alleen na inloggen; met Supabase alleen beheerders |
| Rechten voor de klant in het CMS | ✅ via tabel `og_beheerders` (Row Level Security) |
| W3C-validator | ⏳ na online zetten |
| Security headers A/A+ | ⏳ headers ingesteld in vercel.json, meten na online zetten |
| WCAG 2.1 AA | 🔶 grotendeels (zie technisch ontwerp §9); handmatige test met schermlezer nog doen |

## 4. Gebruikerstest (nog uit te voeren)

**Deelnemers:** 3–5 groepjes (bijvoorbeeld een ouder met kind, een opa/oma, een klasgenoot). **Duur:** ± 10 minuten per groepje.

Opdrachten (zonder uitleg, hardop denken):

1. Start de vaartocht.
2. Waar vaart de boot nu? Wijs het aan op de kaart.
3. Vaar naar de Kalisbrug.
4. Bekijk de oude tekening van de Kalisbrug groot. Wat staat er op de brug?
5. Zet de app in het Engels en weer terug.
6. Ga een stukje terug in de film door over de film te vegen.
7. Zoek wie de app gemaakt heeft.
8. (CMS, medewerker) Verander de kijkvraag bij de Gaardbrug en voeg een foto toe met een archieflink.

| Opdracht | Gelukt? | Tijd | Opmerkingen |
| --- | --- | --- | --- |
| 1 | | | |
| 2 | | | |
| 3 | | | |
| 4 | | | |
| 5 | | | |
| 6 | | | |
| 7 | | | |
| 8 | | | |

**Conclusies en verbeteringen:** …
