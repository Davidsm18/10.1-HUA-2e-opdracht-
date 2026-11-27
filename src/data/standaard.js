// Standaardinhoud van de applicatie. Teksten bij de punten komen uit 'Bronmateriaal en info'
// (Het Utrechts Archief, Ellen Blom). Afbeeldingen worden rechtstreeks van de beeldbank van
// Het Utrechts Archief geladen (IIIF). Alles is aan te passen via het CMS.
//
// Tijden (in seconden) horen bij de film 'Een vaart door de Utrechtsche grachten' (Polygoon, 1929):
//   tStart / tEind = wanneer het punt in beeld is (info verschijnt)
//   tSpring        = waar de film naartoe 'vaart' als je het punt aantikt

const HUA = 'https://hetutrechtsarchief.nl/beeld/'

export const standaardPunten = [
  {
    id: 'start',
    code: 'S',
    volgorde: 0,
    type: 'start',
    actief: true,
    titel: { nl: 'Start: een vaart door de Oudegracht', en: 'Start: a boat trip along the Oudegracht' },
    tekst: {
      nl: 'Tussen de Gaardbrug en de Bezembrug ligt een bijzonder stuk van de Utrechtse Oudegracht. Je vindt er historische bruggen, oude handelshuizen, werfkelders en sporen van het middeleeuwse handelsleven. Een aantal plekken worden tijdens het boottochtje uitgelicht.\n\nDe filmbeelden zijn in 1929 gemaakt door Polygoon (Haarlem), vanaf een varende boot.',
      en: "Between the Gaardbrug and the Bezembrug lies a special stretch of Utrecht's Oudegracht. Here you will find historic bridges, old merchants' houses, wharf cellars and traces of medieval trade. A number of places are highlighted during the boat trip.\n\nThe film was shot in 1929 by Polygoon (Haarlem), from a moving boat.",
    },
    kijkvraag: {
      nl: 'Kijk eens naar het water: het is zo glad als een spiegel. Zie je de bruggen erin weerspiegeld?',
      en: "Look at the water: it's as smooth as a mirror. Can you see the bridges reflected in it?",
    },
    lat: 52.088402,
    lng: 5.121454,
    tStart: 0,
    tEind: 30,
    tSpring: 0,
    geluid: 'water',
    afbeeldingen: [],
  },
  {
    id: 'p1',
    code: '1',
    volgorde: 10,
    type: 'brug',
    actief: true,
    titel: { nl: 'De Gaardbrug', en: 'The Gaardbrug' },
    tekst: {
      nl: 'De Gaardbrug is een van de bruggen over de Utrechtse Oudegracht en ontleent haar naam aan de vroegere bisschoppelijke tuin, die ook wel de ‘gaard’ werd genoemd. Vanaf de brug is er zicht op de Oudegracht en de Domtoren, dit maakt het een populaire plek om foto’s te maken.',
      en: "The Gaardbrug is one of the bridges across Utrecht's Oudegracht. It takes its name from the former bishop's garden, which was also called the 'gaard'. From the bridge you can see the Oudegracht and the Dom Tower, which makes it a popular spot for taking photos.",
    },
    kijkvraag: {
      nl: 'Zie je de mensen op de brug? Zij staan naar jouw boot te kijken!',
      en: 'Can you see the people on the bridge? They are watching your boat!',
    },
    lat: 52.089204,
    lng: 5.121169,
    tStart: 30,
    tEind: 58,
    tSpring: 40,
    geluid: 'klokken',
    afbeeldingen: [
      {
        uuid: '45bf8b14-9fbb-5ee3-e367-37bb389da136',
        catalogusnummer: '903109',
        maker: 'Het Utrechts Archief',
        beschrijving: 'Gezicht op de Oudegracht te Utrecht, vanaf de Gaardbrug, met links de achtergevels van de panden aan de Lijnmarkt en rechts de Donkere Gaard.',
        bijschrift: {
          nl: 'Uitzicht vanaf de Gaardbrug, met links de Lijnmarkt en rechts de Donkere Gaard.',
          en: 'View from the Gaardbrug, with the Lijnmarkt on the left and the Donkere Gaard on the right.',
        },
        link: HUA + 'E154E77CBAE1BBADE0538F04000A554F',
      },
      {
        uuid: '04bbe625-233d-6fbc-1cf0-80fdf45af226',
        catalogusnummer: '22122',
        maker: 'C. Stevens',
        beschrijving: 'Afbeelding van een doorkijk onder de boog van de Gaardbrug over de Oudegracht te Utrecht met op de achtergrond de Maartensbrug en rechts de Donkere Gaard.',
        bijschrift: {
          nl: 'Doorkijk onder de boog van de Gaardbrug, met in de verte de Maartensbrug.',
          en: 'Looking through the arch of the Gaardbrug, with the Maartensbrug in the distance.',
        },
        link: HUA + '0B35692A2EFE5C49924AB82E3B6FEA43',
      },
    ],
  },
  {
    id: 'p1a',
    code: '1a',
    volgorde: 20,
    type: 'plek',
    actief: true,
    titel: { nl: 'De middeleeuwse werven en werfkelders', en: 'The medieval wharves and wharf cellars' },
    tekst: {
      nl: 'Langs de gracht zie je de bijzondere combinatie van een hoger gelegen straat en een lager gelegen werf aan het water. Handelaren gebruikten de werfkelders om goederen op te slaan en rechtstreeks vanaf schepen aan te voeren. Zo groeide de Oudegracht uit tot een belangrijke handelsroute door de stad.',
      en: "Along the canal you can see the special combination of a higher street and a lower wharf at the water's edge. Merchants used the wharf cellars to store goods and to bring them in directly from ships. This is how the Oudegracht grew into an important trade route through the city.",
    },
    kijkvraag: {
      nl: 'Zie je de deuren en bogen in de muur onder de straat? Daar zitten de werfkelders!',
      en: 'Can you see the doors and arches in the wall below the street? Those are the wharf cellars!',
    },
    lat: 52.0894,
    lng: 5.12099,
    tStart: 58,
    tEind: 68,
    tSpring: 60,
    geluid: 'werf',
    afbeeldingen: [
      {
        uuid: '200fa696-de16-1a7b-9ffe-39f4d816e754',
        catalogusnummer: '67316',
        maker: 'Gemeentearchief Utrecht',
        beschrijving: 'Gezicht op de werfkelder ter hoogte van het pand Oudegracht 190 te Utrecht, met links een gedeelte van de Gaardbrug.',
        bijschrift: {
          nl: 'Een werfkelder bij Oudegracht 190, met links een stukje van de Gaardbrug.',
          en: 'A wharf cellar near Oudegracht 190, with part of the Gaardbrug on the left.',
        },
        link: HUA + '17304FEB14DD50B580B52031DBDAE08C',
      },
    ],
  },
  {
    id: 'p1b',
    code: '1b',
    volgorde: 30,
    type: 'plek',
    actief: true,
    titel: { nl: 'Café De Postillon', en: 'Café De Postillon' },
    tekst: {
      nl: 'Aan de Lijnmarkt, vlak bij de Gaardbrug, staat het pand Lijnmarkt 50. Hier zit café De Postillon. Op de foto uit het archief zie je de voorgevel van het café.',
      en: 'On the Lijnmarkt, close to the Gaardbrug, stands the building at Lijnmarkt 50. This is where café De Postillon is located. In the archive photo you can see the front of the café.',
    },
    kijkvraag: {
      nl: 'Wat zou jij bestellen in café De Postillon?',
      en: 'What would you order at café De Postillon?',
    },
    lat: 52.089217,
    lng: 5.120968,
    tStart: 68,
    tEind: 76,
    tSpring: 68,
    geluid: 'cafe',
    afbeeldingen: [
      {
        uuid: 'bab94e7e-2735-9736-19ff-fd6ae697f104',
        catalogusnummer: '906087',
        maker: 'D.C. Goosen',
        beschrijving: 'Gezicht op de voorgevel van het pand Lijnmarkt 50 (Café de Postillon) bij de Gaardbrug te Utrecht.',
        bijschrift: {
          nl: 'De voorgevel van Lijnmarkt 50: café De Postillon bij de Gaardbrug.',
          en: 'The front of Lijnmarkt 50: café De Postillon near the Gaardbrug.',
        },
        link: HUA + 'FF48325FF02695B5E0538F04000A4889',
      },
    ],
  },
  {
    id: 'p1c',
    code: '1c',
    volgorde: 40,
    type: 'plek',
    actief: true,
    titel: { nl: 'Lijnmarkt en Lichte Gaard', en: 'Lijnmarkt and Lichte Gaard' },
    tekst: {
      nl: 'Tussen de Gaardbrug en de Maartensbrug kijk je links tegen de achterkanten van de huizen aan de Lijnmarkt. Rechts liggen de Donkere Gaard en de Lichte Gaard. Op oude foto’s en prenten uit het archief zie je dit stuk gracht met de Maartensbrug op de achtergrond.',
      en: 'Between the Gaardbrug and the Maartensbrug you look at the backs of the houses on the Lijnmarkt on your left. On the right are the Donkere Gaard and the Lichte Gaard. Old photos and prints from the archive show this stretch of canal with the Maartensbrug in the background.',
    },
    kijkvraag: {
      nl: 'Zoek op de foto’s de enorme ijspegels. Brrr!',
      en: 'Find the enormous icicles in the photos. Brrr!',
    },
    lat: 52.089819,
    lng: 5.120765,
    tStart: 76,
    tEind: 90,
    tSpring: 76,
    geluid: 'markt',
    afbeeldingen: [
      {
        uuid: '9eccfde2-851f-cb84-0fcd-c581f2f4f0a7',
        catalogusnummer: '1587',
        maker: '',
        beschrijving: 'Gezicht op de Oudegracht te Utrecht met op de achtergrond de Maartensbrug; links de achtergevels van enkele huizen aan de Lijnmarkt; rechts de achtergevels van de huizen Donkere Gaard 1-13.',
        bijschrift: {
          nl: 'De Oudegracht met de Maartensbrug op de achtergrond; links de Lijnmarkt, rechts de Donkere Gaard.',
          en: 'The Oudegracht with the Maartensbrug in the background; the Lijnmarkt on the left, the Donkere Gaard on the right.',
        },
        link: HUA + '74208D558E535B50BA7C6690258D82BD',
      },
      {
        uuid: '29c41d21-8d09-875a-133c-0550e14207a5',
        catalogusnummer: '852287',
        maker: 'Euro Color Cards',
        beschrijving: 'Gezicht op de Oudegracht te Utrecht, vanaf de Gaardbrug, met links de achterzijdes van de huizen aan de Lijnmarkt, rechts de Donkere Gaard en op de achtergrond de Maartensbrug.',
        bijschrift: {
          nl: 'Vanaf de Gaardbrug: links de Lijnmarkt, rechts de Donkere Gaard en in de verte de Maartensbrug.',
          en: 'From the Gaardbrug: the Lijnmarkt on the left, the Donkere Gaard on the right and the Maartensbrug in the distance.',
        },
        link: HUA + 'B92A187339A5B6C3E0534701000ABA07',
      },
      {
        uuid: '4e7d74fd-ec94-d774-3896-bed862f9cd0e',
        catalogusnummer: '905747',
        maker: 'D.C. Goosen',
        beschrijving: 'Afbeelding van grote ijspegels aan de afvoeren naar de Oudegracht, onder de Lichte Gaard te Utrecht, vanaf de Maartensbrug.',
        bijschrift: {
          nl: 'Grote ijspegels aan de afvoeren onder de Lichte Gaard, gezien vanaf de Maartensbrug.',
          en: 'Huge icicles on the drains below the Lichte Gaard, seen from the Maartensbrug.',
        },
        link: HUA + 'FCC5D27D5122834BE0538F04000A363D',
      },
      {
        uuid: '7031d74f-2d2c-380f-827c-200e860b7527',
        catalogusnummer: '835793',
        maker: 'Fotodienst GAU',
        beschrijving: 'Gezicht over de Oudegracht te Utrecht met rechts de Lichte Gaard, in het midden de Maartensbrug en links de achtergevels van enkele huizen aan de Lijnmarkt.',
        bijschrift: {
          nl: 'De Oudegracht met rechts de Lichte Gaard en in het midden de Maartensbrug.',
          en: 'The Oudegracht with the Lichte Gaard on the right and the Maartensbrug in the middle.',
        },
        link: HUA + '914585185317B66CE0534701000A4FFB',
      },
      {
        uuid: '1bc62776-9554-9803-a99e-cad07c40cc99',
        catalogusnummer: '22275',
        maker: 'H. Kruythof',
        beschrijving: 'Gezicht op de voorgevels van de panden Lichte Gaard 8-lager te Utrecht met op de achtergrond de Maartensbrug over de Oudegracht en de Vismarkt.',
        bijschrift: {
          nl: 'De huizen aan de Lichte Gaard, met de Maartensbrug en de Vismarkt op de achtergrond.',
          en: 'The houses on the Lichte Gaard, with the Maartensbrug and the Vismarkt in the background.',
        },
        link: HUA + 'E7B5AE826B105025BA2D34396DA909A1',
      },
    ],
  },
  {
    id: 'p2',
    code: '2',
    volgorde: 50,
    type: 'brug',
    actief: true,
    titel: { nl: 'De Maartensbrug', en: 'The Maartensbrug' },
    tekst: {
      nl: 'De Maartensbrug is de oudste brug over de Utrechtse Oudegracht. De brug werd oorspronkelijk de Borchbrug genoemd, omdat hij toegang gaf tot de bisschoppelijke burcht op de plek van het huidige Domplein. De eerste stenen brug werd in 1404 gebouwd en in 1906 verbreed om ruimte te maken voor het toenemende verkeer en de paardentram. De huidige naam verwijst naar Sint-Maarten, de beschermheilige van Utrecht.',
      en: "The Maartensbrug is the oldest bridge across Utrecht's Oudegracht. It was originally called the Borchbrug, because it gave access to the bishop's castle on the site of today's Domplein. The first stone bridge was built in 1404 and widened in 1906 to make room for the increasing traffic and the horse-drawn tram. Its current name refers to Saint Martin, the patron saint of Utrecht.",
    },
    kijkvraag: {
      nl: 'Kijk goed naar de brug: rijdt er iets overheen?',
      en: 'Look closely at the bridge: is anything driving across it?',
    },
    lat: 52.0904,
    lng: 5.120395,
    tStart: 90,
    tEind: 108,
    tSpring: 90,
    geluid: 'paard',
    afbeeldingen: [
      {
        uuid: '13d36fd9-e198-7c4d-3ec7-8a19b2e9190b',
        catalogusnummer: '822378',
        maker: 'Fotodienst GAU',
        beschrijving: 'Gezicht op de Maartensbrug over de Oudegracht te Utrecht vanaf de Gaardbrug; op de achtergrond het Stadhuis.',
        bijschrift: {
          nl: 'De Maartensbrug gezien vanaf de Gaardbrug, met op de achtergrond het stadhuis.',
          en: 'The Maartensbrug seen from the Gaardbrug, with the city hall in the background.',
        },
        link: HUA + 'C744769E072555D49E2E03E92DBCB604',
      },
      {
        uuid: '5ff85650-d6df-156b-8847-09ec37cf4534',
        catalogusnummer: '822375',
        maker: 'Fotodienst GAU',
        beschrijving: 'Gezicht op de Maartensbrug over de Oudegracht te Utrecht, vanaf de werf onder de Lichte Gaard; op de achtergrond de achtergevels van enkele panden aan de Choorstraat.',
        bijschrift: {
          nl: 'De Maartensbrug gezien vanaf de werf onder de Lichte Gaard.',
          en: 'The Maartensbrug seen from the wharf below the Lichte Gaard.',
        },
        link: HUA + '62665B8EA2525EC3A01EDA19075CF809',
      },
      {
        uuid: 'b1b788e0-8305-3e79-8c04-3d3d508cec04',
        catalogusnummer: '406922',
        maker: 'S. Budde',
        beschrijving: 'Afbeelding van een schuit met kratten in de Oudegracht te Utrecht, ter hoogte van de Maartensbrug.',
        bijschrift: {
          nl: 'Een schuit met kratten in de Oudegracht bij de Maartensbrug.',
          en: 'A barge loaded with crates in the Oudegracht near the Maartensbrug.',
        },
        link: HUA + 'B2BD88E3DE5B2173E0534701000A486F',
      },
      {
        uuid: 'a7ac7eab-039b-04d7-f63a-53fc99777f49',
        catalogusnummer: '843972',
        maker: 'Fotodienst HUA',
        beschrijving: 'Gezicht op de Vismarkt te Utrecht aan het begin van de avond, vanaf de Maartensbrug.',
        bijschrift: {
          nl: 'De Vismarkt aan het begin van de avond, gezien vanaf de Maartensbrug.',
          en: 'The Vismarkt in the early evening, seen from the Maartensbrug.',
        },
        link: HUA + '9196B3E9A5CA84CCE0534701000AE217',
      },
      {
        uuid: '9b44fffd-b5a8-2bf0-2665-507eb24613bb',
        catalogusnummer: '914725',
        maker: 'Het Utrechts Archief',
        beschrijving: 'Afbeelding van een rondvaartboot in de Oudegracht te Utrecht, gezien vanaf de Maartensbrug, met links de Zoutmarkt, in het midden de Kalisbrug en rechts de Vismarkt.',
        bijschrift: {
          nl: 'Een rondvaartboot bij de Maartensbrug; in het midden de Kalisbrug.',
          en: 'A canal tour boat near the Maartensbrug; the Kalisbrug in the middle.',
        },
        link: HUA + '40B5CB65EE7835E2E0638F04000A82E2',
      },
    ],
  },
  {
    id: 'p2a',
    code: '2a',
    volgorde: 60,
    type: 'plek',
    actief: true,
    titel: { nl: 'De Vismarkt', en: 'The Vismarkt (fish market)' },
    tekst: {
      nl: 'De Vismarkt is de oudste markt van Utrecht. Al eeuwenlang wordt op het gedeelte van de Oudegracht tussen de Stadhuisbrug en de Maartensbrug vis verhandeld. Dit deel van de gracht ontleent zijn naam dan ook aan de markt.',
      en: 'The Vismarkt (fish market) is the oldest market in Utrecht. For centuries, fish has been traded on the part of the Oudegracht between the Stadhuisbrug and the Maartensbrug. This part of the canal is therefore named after the market.',
    },
    kijkvraag: {
      nl: 'Hier werd vroeger vis verkocht. Welke vis zou jij kopen?',
      en: 'Fish used to be sold here. Which fish would you buy?',
    },
    lat: 52.0908,
    lng: 5.12032,
    tStart: 108,
    tEind: 115,
    tSpring: 108,
    geluid: 'meeuwen',
    afbeeldingen: [
      {
        uuid: '1bd5ff65-b4dd-9ad4-46c1-c90205d6073a',
        catalogusnummer: '816418',
        maker: 'F.F. van der Werf',
        beschrijving: 'Afbeelding van de restauratie van de kelder aan de Zoutmarkt achter het pand Choorstraat 42 te Utrecht. Links een gedeelte van de Maartensbrug over de Oudegracht.',
        bijschrift: {
          nl: 'Restauratie van een kelder aan de Zoutmarkt; links een stukje van de Maartensbrug.',
          en: 'Restoration of a cellar on the Zoutmarkt; part of the Maartensbrug on the left.',
        },
        link: HUA + '72DD2DCB9BAC546FBBBCF5C1111CC735',
      },
    ],
  },
  {
    id: 'p3',
    code: '3',
    volgorde: 70,
    type: 'brug',
    actief: true,
    titel: { nl: 'De Kalisbrug', en: 'The Kalisbrug' },
    tekst: {
      nl: 'De Kalisbrug, ook wel Visbrug genoemd, vormde een belangrijk onderdeel van de Vismarkt en diende als visafslag. Wanneer er voldoende vis was aangevoerd, kondigde de stadsomroeper de verkoop aan. De vis werd vers gehouden in viskaren die in de gracht hingen en verkocht vanaf visbanken op de brug. De traditionele vismarkt verdween aan het begin van de 20e eeuw, maar in de winkels aan de Vismarkt bleven nog lange tijd visverkopers actief. De laatste traditionele viswinkel sloot in 1970.',
      en: 'The Kalisbrug, also called the Visbrug (fish bridge), was an important part of the fish market and served as a fish auction. When enough fish had been brought in, the town crier announced the sale. The fish was kept fresh in fish crates hanging in the canal and sold from fish stalls on the bridge. The traditional fish market disappeared at the beginning of the 20th century, but fishmongers stayed active in the shops on the Vismarkt for a long time. The last traditional fish shop closed in 1970.',
    },
    kijkvraag: {
      nl: 'Vergelijk de film met de oude tekening van de Kalisbrug. Wat staat er op de brug?',
      en: 'Compare the film with the old drawing of the Kalisbrug. What is standing on the bridge?',
    },
    lat: 52.090969,
    lng: 5.120205,
    tStart: 115,
    tEind: 137,
    tSpring: 115,
    geluid: 'handbel',
    afbeeldingen: [
      {
        uuid: 'e29cbbe4-0136-9b3c-7be8-5d3086733270',
        catalogusnummer: '603347',
        maker: 'W.C. van Dijk (1826-1881)',
        beschrijving: 'Gezicht op de Oudegracht en de Vismarkt te Utrecht uit het zuiden, met de Kalisbrug met het visafslaghuisje en op de achtergrond de zijgevel van het stadhuis.',
        bijschrift: {
          nl: 'Oude tekening: de Kalisbrug met het visafslaghuisje, op de achtergrond het stadhuis.',
          en: 'Old drawing: the Kalisbrug with the fish auction house, the city hall in the background.',
        },
        link: HUA + '452C4EF2E0F15EDA9ACADF86F8E57F51',
      },
      {
        uuid: '6a4beb57-13d8-9fbe-2bd1-5e51dfcc26ce',
        catalogusnummer: '852310',
        maker: 'Euro Color Cards',
        beschrijving: 'Afbeelding van het terras op de Kalisbrug te Utrecht, met op de achtergrond de panden aan de Vismarkt.',
        bijschrift: {
          nl: 'Het terras op de Kalisbrug, met de huizen aan de Vismarkt.',
          en: 'The terrace on the Kalisbrug, with the houses on the Vismarkt.',
        },
        link: HUA + 'B92F162A1FAB12C0E0534701000A2676',
      },
      {
        uuid: '326389fa-ea1e-fc17-7418-1cb844feed51',
        catalogusnummer: '852298',
        maker: 'Euro Color Cards',
        beschrijving: 'Gezicht op de Kalisbrug te Utrecht, met op de voorgrond een terras op de werf langs de Oudegracht, geheel links de huizen aan de Zoutmarkt en rechts de Vismarkt. Op de achtergrond het Stadhuis.',
        bijschrift: {
          nl: 'De Kalisbrug met een terras op de werf; op de achtergrond het stadhuis.',
          en: 'The Kalisbrug with a terrace on the wharf; the city hall in the background.',
        },
        link: HUA + 'B92C390A7BF7CB12E0534701000AB712',
      },
    ],
  },
  {
    id: 'p5',
    code: '5',
    volgorde: 80,
    type: 'brug',
    actief: true,
    titel: { nl: 'De Stadhuisbrug en het stadhuis', en: 'The Stadhuisbrug and the city hall' },
    tekst: {
      nl: 'De Stadhuisbrug dankt haar naam aan het Utrechtse stadhuis dat direct aan de brug ligt. Op deze plek zetelde het stadsbestuur al vanaf de 14e eeuw. De brug ontstond in de 16e eeuw, toen twee bestaande bruggen, de Broodbrug en de Huidenbrug, met elkaar werden verbonden en overkluisd. Het plein dat hierdoor ontstond, werd gebruikt voor openbare afkondigingen van besluiten van het stadsbestuur en kreeg later de naam Stadhuisbrug.',
      en: "The Stadhuisbrug owes its name to Utrecht's city hall, which stands right next to the bridge. The city council has been based on this spot since the 14th century. The bridge was created in the 16th century, when two existing bridges, the Broodbrug and the Huidenbrug, were joined together and vaulted over. The square created in this way was used for public announcements of decisions by the city council and was later named Stadhuisbrug.",
    },
    kijkvraag: {
      nl: 'Zie je hoeveel mensen er op de brug staan? Daarna vaar je een donkere tunnel in!',
      en: 'Can you see how many people are standing on the bridge? Then you sail into a dark tunnel!',
    },
    lat: 52.0915,
    lng: 5.1197,
    tStart: 137,
    tEind: 183,
    tSpring: 137,
    geluid: 'tunnel',
    afbeeldingen: [
      {
        uuid: '6fe37b70-546a-32ad-eb7a-7bd61764cbfa',
        catalogusnummer: '83650',
        maker: 'Fotodienst GAU',
        beschrijving: 'Gezicht op de westzijde van de Stadhuisbrug over de Oudegracht te Utrecht, uit het zuidwesten.',
        bijschrift: {
          nl: 'De westkant van de Stadhuisbrug over de Oudegracht.',
          en: 'The west side of the Stadhuisbrug across the Oudegracht.',
        },
        link: HUA + 'AA8056D41AB75229B8D85A70192C714D',
      },
      {
        uuid: '14615f55-344c-5a52-1751-a88aeecf6548',
        catalogusnummer: '119657',
        maker: 'W.M.P.A. en M.L. Bakx',
        beschrijving: 'Gezicht op de werf langs de Oudegracht te Utrecht, tussen de Bezembrug (achtergrond) en Stadhuisbrug.',
        bijschrift: {
          nl: 'De werf tussen de Stadhuisbrug en de Bezembrug (achtergrond).',
          en: 'The wharf between the Stadhuisbrug and the Bezembrug (background).',
        },
        link: HUA + 'E368FFAC3A8A51798AB601A94CEAB7AE',
      },
      {
        uuid: '7c7ea0d0-d183-1a9f-1e34-745f7560ae9a',
        catalogusnummer: '856849',
        maker: 'J.M. Vermeulen',
        beschrijving: 'Gezicht op het terras aan de Oudegracht te Utrecht ter hoogte van de Stadhuisbrug.',
        bijschrift: {
          nl: 'Het terras aan de Oudegracht bij de Stadhuisbrug.',
          en: 'The terrace on the Oudegracht near the Stadhuisbrug.',
        },
        link: HUA + 'DB73D181F47BBAE0E0538F04000AC07C',
      },
    ],
  },
]

export const standaardInstellingen = {
  videoUrl: '/video/oudegracht-1929.mp4',
  inactiefSeconden: 90,
  // IJkpunten: op welk moment in de film vaart de boot onder welke brug door?
  // Hiermee loopt de boot op de kaart gelijk met de film (aan te passen in het CMS).
  ijkpunten: [
    { naam: 'Begin van de film', t: 0, lat: 52.08833, lng: 5.12148 },
    { naam: 'Hamburgerbrug', t: 6.5, lat: 52.088402, lng: 5.121454 },
    { naam: 'Gaardbrug', t: 56, lat: 52.089204, lng: 5.121169 },
    { naam: 'Maartensbrug', t: 106.5, lat: 52.0904, lng: 5.120395 },
    { naam: 'Kalisbrug', t: 129, lat: 52.090969, lng: 5.120205 },
    { naam: 'Stadhuisbrug (ingang)', t: 154, lat: 52.091385, lng: 5.119897 },
    { naam: 'Einde van de film', t: 183, lat: 52.09156, lng: 5.1196 },
  ],
  intro: {
    titel: { nl: 'Ontmoet de Oudegracht', en: 'Meet the Oudegracht' },
    tekst: {
      nl: 'Stap in de boot en vaar mee over de Oudegracht, zoals die er in 1929 uitzag! Onderweg ontdek je met de kaart, oude foto’s en tekeningen uit Het Utrechts Archief hoe mensen hier leefden, werkten en elkaar ontmoetten.',
      en: 'Step into the boat and sail along the Oudegracht as it looked in 1929! Along the way, the map and old photos and drawings from Het Utrechts Archief show you how people lived, worked and met each other here.',
    },
  },
  colofon: {
    tekst: {
      nl: 'Ontmoet de Oudegracht is gemaakt voor de tentoonstelling ‘Ontmoet de Oudegracht’ van Het Utrechts Archief (2027), ter gelegenheid van 900 jaar Oudegracht.',
      en: "Meet the Oudegracht was made for the exhibition 'Ontmoet de Oudegracht' (Meet the Oudegracht) at Het Utrechts Archief (2027), to mark 900 years of the Oudegracht.",
    },
    makers: 'Studenten Webdevelopment – Grafisch Lyceum Utrecht',
  },
}
