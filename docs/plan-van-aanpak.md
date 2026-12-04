# Plan van Aanpak – Ontmoet de Oudegracht

## 1. Inleiding

**Opdracht.** Een interactieve webapplicatie voor de tentoonstelling ‘Ontmoet de Oudegracht’ van Het Utrechts Archief (HUA). De basis is een film uit 1929,
gemaakt vanaf een varende boot op de Oudegracht. Naast de film loopt een kaart mee, en bij bruggen en plekken langs de route verschijnen informatie en beelden
uit het archief. Daarnaast bouwen we een CMS waarmee medewerkers de inhoud zelf kunnen beheren.

**Opdrachtgever.** Het Utrechts Archief, contactpersoon Ellen Blom (educator). HUA bewaart documenten, foto’s, kaarten en films over de geschiedenis van
Utrecht en zorgt dat die voor iedereen beschikbaar zijn. In 2027 bestaat de Oudegracht 900 jaar; daarom opent HUA in maart 2027 een tijdelijke tentoonstelling.

**Doelstelling.** Bezoekers (families) laten ontdekken hoe de Oudegracht er in 1929 uitzag, hoe mensen er leefden, werkten en elkaar ontmoetten, en zo met
nieuwe ogen naar de Oudegracht laten kijken.

## 2. Doelgroep

| Wie | Wat betekent dat voor het ontwerp? |
| --- | --- |
| Families: kinderen (± 6–12), ouders, grootouders | Korte, duidelijke teksten; kijkvragen voor kinderen; grote knoppen; geluid |
| Bezoekers met weinig digitale ervaring | Werkt met tikken en vegen, geen verborgen bediening, korte uitleg bij de start |
| Internationale bezoekers | Engelse versie |
| Bezoekers met een beperking | WCAG 2.1 AA: contrast, toetsenbord, schermlezer, minder beweging, geluid uit te zetten |
| Voorbijgangers in de tentoonstelling | Wachtstand: film speelt en nodigt van afstand uit om het scherm aan te raken |
| Medewerkers van HUA (CMS) | Eenvoudig CMS in begrijpelijke taal, zonder technische kennis te gebruiken |

## 3. Projectdoelen en randvoorwaarden

### SMART-doelen

1. Op **7 december 2026** staat er een werkende webapplicatie waarin de film van 1929 speelt en een kaart **live** meeloopt (positie van de boot synchroon
   met de film, afwijking kleiner dan één brug).
2. Alle **9 punten** uit het bronmateriaal (inclusief start) zijn opgenomen met tekst (NL en EN) en de aangeleverde archiefbeelden.
3. Een bezoeker kan met **één tik** op de kaart of in de routebalk naar elk punt varen; dat duurt hooguit 2 seconden.
4. De app voldoet aan de belangrijkste **WCAG 2.1 AA**-criteria (contrast ≥ 4,5:1, toetsenbordbediening, tekstalternatieven), getoetst met een checklist.
5. Een HUA-medewerker kan in het **CMS** zonder hulp een tekst wijzigen en een foto toevoegen (getest met een gebruikerstest, slaagt in < 5 minuten).
6. De app laadt op een normale verbinding in **minder dan 4 seconden** (zonder de film).

### Randvoorwaarden

- Webtechniek (vrije keuze); wij kiezen Vue 3 + Vite, met Supabase als database en Hostinger als hosting (zie technisch ontwerp).
- Touch-bediening op een groot digibord, géén mouseover; responsive voor andere schermen.
- Huisstijl van hetutrechtsarchief.nl; header en footer van de HUA-site (overgenomen uit ons 6.1-project).
- Teksten en beelden van HUA; kaartdata van OpenStreetMap (met bronvermelding).
- Werken in duo of alleen, tijdens de programmeerlessen volgens rooster; dagelijks committen in Git.

## 4. Fasering en planning

| Week | Datum (2026) | Fase | Resultaat |
| --- | --- | --- | --- |
| 1 | 9–13 nov | Voorbereiden | Kick-off (ma), toelichting Ellen Blom (wo 11 nov), film samen bekijken, brainstorm, **debriefing** |
| 2 | 16–20 nov | Ontwerpen en starten | Schetsen/wireframes, **plan van aanpak**, **technisch ontwerp**, **offerte**, Git-repo, basis van de app |
| 3 | 23–27 nov | Bouwen en testen | Film + kaart + routebalk + infopaneel, archiefbeelden, geluid, CMS; eerste tests |
| 4 | 30 nov–4 dec | Afronden | Gebruikerstest, toegankelijkheid, CMS afmaken, online zetten, **testrapport**, **demonstratievideo**, presentatie voorbereiden |
| 5 | ma 7 dec – wo 9 dec | Opleveren | Inleveren (ma 7 dec); **presentatie** bij HUA op wo 9 dec als je geselecteerd wordt; beoordeling, evaluatie en reflectie |

### Takenbord

In plaats van een Trello-bord staat de planning met de status per taak in [planning.md](planning.md). Stand op 4 december 2026:

- [x] Debriefing schrijven + vragen voor Ellen
- [x] Film analyseren: wanneer vaart de boot onder welke brug door?
- [x] Archiefbeelden opzoeken (beeldbank, IIIF-adressen)
- [x] Kaart maken (OpenStreetMap-data in HUA-stijl)
- [x] Filmspeler met vegen, pijlen en afspeelknoppen
- [x] Kaart die live meeloopt + varen naar een punt
- [x] Routebalk (mini-map) onder de film
- [x] Infopaneel met tekst, kijkvraag en foto’s + fotoviewer
- [x] Uitleg-pop-up, colofon, NL/EN, geluid, wachtstand voor het digibord
- [x] CMS: punten, teksten, tijden, kaartplek, foto’s, geluid, instellingen
- [ ] Database (Supabase) koppelen en CMS-gebruiker aanmaken (optioneel; CMS werkt nu in demo-modus)
- [x] Klaarzetten voor Hostinger (`.htaccess`, PHP-versie van de serverfunctie)
- [x] Online zetten op Hostinger
- [ ] Testen op iPad, Android en Windows
- [x] Gebruikerstest (Jan en Tom) + resultaten verwerken
- [ ] Antwoorden van Ellen verwerken
- [x] Demonstratie opnemen (GIF, website + CMS)
- [ ] Presentatie maken en oefenen

## 5. Taakverdeling

| Rol | Wie | Taken |
| --- | --- | --- |
| Front-end / interactie | DavidSM | Film, kaart, routebalk, animaties, geluid |
| Content / CMS | DavidSM | Teksten, beelden, CMS, database |
| Test en documentatie | DavidSM | Testplan, gebruikerstest, documenten, presentatie |

*Team **de DSM** bestaat uit één persoon (DavidSM), die alle rollen vervult.*

## 6. Risico’s

| Risico | Kans | Gevolg | Maatregel |
| --- | --- | --- | --- |
| Film loopt niet gelijk met de kaart | Middel | Verwarrend voor bezoekers | IJkpunten per brug, in het CMS aan te passen |
| Geen internet bij het digibord | Laag | Foto’s laden niet | Kaart en film staan in de app zelf; foto’s eventueel lokaal opslaan |
| Digibord gedraagt zich anders dan een laptop | Middel | Knoppen te klein / gebaren werken niet | Grote touch-doelen, testen op touchscreen, kioskmodus |
| Database niet op tijd gekoppeld | Middel | CMS alleen in demo-modus | Demo-modus werkt zonder database; stappenplan in docs |
| Rechten op beelden/film onduidelijk | Laag | Niet online te tonen | Vraag aan Ellen (debriefing vraag 8), bronvermelding in colofon |
| Te weinig tijd | Middel | Onderdelen niet af | Eerst de eisen (must have), daarna wensen |

## 7. Kwaliteit en communicatie

- Dagelijks committen met duidelijke berichten (dient ook als logboek).
- Testen volgens de checklist in [testrapport.md](testrapport.md), inclusief WCAG en touch.
- Vragen aan de opdrachtgever via de docent of per mail aan Ellen Blom.
