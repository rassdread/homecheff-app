import type { Bi } from '@/lib/i18n/seoLandingSources';

const steps = {
  stepsTitle: { nl: 'Zo ga je verder', en: 'How you continue' },
  step1: { nl: 'Kies de pagina die bij je vraag past.', en: 'Choose the page that matches your question.' },
  step2: { nl: 'Lees wat HomeCheff wel en niet doet.', en: 'Read what HomeCheff does and does not do.' },
  step3: { nl: 'Open de aanvraagpagina of de bestaande aanmelding.', en: 'Open the request page or the existing signup.' },
  step4: { nl: 'Adressen, maten en een moment vul je in wanneer het formulier openstaat.', en: 'Enter addresses, measurements and a time when the form is open.' },
  step5: { nl: 'Een rit bestaat pas als een bezorger beschikbaar is of een voorstel accepteert.', en: 'A trip exists only when a courier is available or accepts a proposal.' },
  mistakesTitle: { nl: 'Wat deze pagina niet belooft', en: 'What this page does not promise' },
} as const;

export const deliveryChoicePage: Record<string, Bi> = {
  metaTitle: { nl: 'Laat iets ophalen en bezorgen', en: 'Have something picked up and delivered' },
  metaDescription: {
    nl: 'Kies een losse bezorging, een pakket, een passende grote lading of werk als bezorger. HomeCheff bevestigt een rit pas als een bezorger beschikbaar is.',
    en: 'Choose a separate delivery, a parcel, a fitting large load, or work as a courier. HomeCheff confirms a trip only when a courier is available.',
  },
  title: { nl: 'Laat iets ophalen en bezorgen', en: 'Have something picked up and delivered' },
  intro: {
    nl: 'Hier kies je wat je wilt doen. Iets laten ophalen en afleveren, zelf bezorgen, of een bezorgbedrijf aanmelden. Een rit is pas bevestigd als een bezorger beschikbaar is of een voorstel accepteert. Een gewenst moment is geen gegarandeerde aankomst en geen spoeddienst.',
    en: 'Here you choose what you want to do. Have something picked up and dropped off, deliver yourself, or register a delivery company. A trip is confirmed only when a courier is available or accepts a proposal. A preferred time is not a guaranteed arrival and not a rush service.',
  },
  doorsTitle: { nl: 'Drie ingangen', en: 'Three doors' },
  doorsBody: {
    nl: 'Een opdrachtgever gebruikt Bezorging aanvragen. Dat formulier is alleen te gebruiken wanneer bezorging openstaat. Een bezorger leest Bezorger worden en meldt zich daarna aan. Een bestaand bezorgbedrijf leest eerst de openbare uitleg en gaat daarna naar de bestaande aanmelding. Die aanmelding staat achter een privépade en is geen openbare statuspagina.',
    en: 'A customer uses Request a delivery. That form can be used only when delivery is open. A courier reads Become a courier and then signs up. An existing delivery company reads the public explanation first and then goes to the existing signup. That signup sits behind a private path and is not a public status page.',
  },
  orderTitle: { nl: 'Losse rit of een bestelling', en: 'A separate trip or an order' },
  orderBody: {
    nl: 'Een losse rit heeft geen product op HomeCheff. Bij een product kan bezorging in de checkout staan als de maker dat aanbiedt. Eten verkopen blijft op de kook- en verkooppagina’s. Deze hub is geen maaltijdbezorging.',
    en: 'A separate trip has no product on HomeCheff. For a product, delivery can appear in checkout when the maker offers it. Selling food stays on the cooking and selling pages. This hub is not meal delivery.',
  },
  priceTitle: { nl: 'Prijs zonder prijslijst', en: 'A price without a price list' },
  priceBody: {
    nl: 'HomeCheff publiceert geen eigen tariefkaart en geen voorbeeldbedrag. Bij een pakket zie je de prijs uit de instellingen van de bezorger: startbedrag, bedrag per kilometer buiten de gratis straal, en minstens het minimum. Zonder aangezette prijzen is de prijs niet compleet. Bij Transport stel jij een bedrag voor, en dat geldt pas na acceptatie. Van de afgesproken bezorgprijs houdt HomeCheff 12 procent in en ontvangt de bezorger 88 procent.',
    en: 'HomeCheff publishes no tariff card of its own and no example amount. For a parcel you see the price from the courier’s settings: a starting amount, an amount per kilometre beyond the free radius, and at least the minimum. Without prices switched on, the price is incomplete. For Transport you propose an amount, and it applies only after acceptance. Of the agreed delivery price, HomeCheff keeps 12 percent and the courier receives 88 percent.',
  },
  regionTitle: { nl: 'Geen pagina per stad', en: 'No page per city' },
  regionBody: {
    nl: 'Er is geen aparte pagina per stad en geen belofte van landelijke dekking. Je ziet een bezorger alleen als die bij het adres, het moment en de lading past.',
    en: 'There is no separate page per city and no promise of nationwide coverage. You see a courier only when that person fits the address, the time and the load.',
  },
  limitsTitle: { nl: 'Breekbaar, retour en koeling', en: 'Fragile goods, a return and cooling' },
  limitsBody: {
    nl: 'Deze pagina noemt geen verzekerd bedrag en geen speciale behandeling voor breekbare spullen. Een rit is geen retourlabel van een pakketdienst. Actieve koeling is, als Transport op het formulier staat, een vinkje dat bezorgers filtert die koeling aanbieden. Het is geen koelketen.',
    en: 'This page states no insured amount and no special handling for fragile goods. A trip is not a return label from a parcel service. Active cooling, when Transport is on the form, is a tick that filters couriers who offer cooling. It is not a cold chain.',
  },
  helpTitle: { nl: 'Plannen, contact en annuleren', en: 'Planning, contact and cancellation' },
  helpBody: {
    nl: 'Je plant via het formulier: twee adressen, een gewenst moment, gewicht en maten. Een bestaande aanvraag open je via je eigen link. Die link is privé. Annuleren doe je daar. Een geannuleerde betaling is geen actieve opdracht, en een terugbetaling zie je bij die aanvraag. Een vraag over de dienst gaat via contact of de veelgestelde vragen.',
    en: 'You plan through the form: two addresses, a preferred time, weight and measurements. You open an existing request through your own link. That link is private. You cancel there. A cancelled payment is not an active job, and a refund is shown on that request. A question about the service goes through contact or the frequently asked questions.',
  },
  ...steps,
  mistakesBody: {
    nl: 'Zo snel mogelijk is geen spoedgarantie. Geen bezorger in de buurt betekent geen bevestigde rit. Een opgeslagen aanvraaglink hoort niet in een zoekresultaat.',
    en: 'As soon as possible is not a rush guarantee. No courier nearby means no confirmed trip. A saved request link does not belong in a search result.',
  },
  cta: { nl: 'Bezorging aanvragen', en: 'Request a delivery' },
  ctaSub: { nl: 'Het formulier bestaat al. Deze pagina legt alleen de keuze uit.', en: 'The form already exists. This page only explains the choice.' },
  linkRequest: { nl: 'Bezorging aanvragen', en: 'Request a delivery' },
  linkParcel: { nl: 'Een pakket laten ophalen', en: 'Have a parcel picked up' },
  linkFurniture: { nl: 'Een meubel laten vervoeren', en: 'Have furniture moved' },
  linkBusiness: { nl: 'Zakelijke bezorging', en: 'Business delivery' },
  linkCourier: { nl: 'Bezorger worden', en: 'Become a courier' },
  linkCompany: { nl: 'Bezorgbedrijf aansluiten', en: 'Connect a delivery company' },
  linkContact: { nl: 'Contact', en: 'Contact' },
  linkFaq: { nl: 'Veelgestelde vragen', en: 'Frequently asked questions' },
};

export const furnitureDeliveryPage: Record<string, Bi> = {
  metaTitle: { nl: 'Een bank, kast of ander meubel laten vervoeren', en: 'Have a sofa, cupboard or other furniture moved' },
  metaDescription: {
    nl: 'Laat een meubel vervoeren als het in het voertuig past. Je vult gewicht en maten in. Tillen, een trap en een verzekerd bedrag staan niet vast.',
    en: 'Have furniture moved when it fits the vehicle. You enter weight and measurements. Lifting, stairs and an insured amount are not fixed.',
  },
  title: { nl: 'Een bank, kast of ander meubel laten vervoeren', en: 'Have a sofa, cupboard or other furniture moved' },
  intro: {
    nl: 'Een bank, kast of ander meubel vraag je aan als Transport op het formulier staat. Je vult lengte, breedte, hoogte en gewicht in. Past het niet, dan zie je geen passende bezorger of de melding dat de lading te zwaar is.',
    en: 'You request a sofa, cupboard or other furniture when Transport is on the form. You enter length, width, height and weight. If it does not fit, you see no matching courier or the notice that the load is too heavy.',
  },
  fitTitle: { nl: 'Passen is een inschatting', en: 'Fitting is an estimate' },
  fitBody: {
    nl: 'Even afstemmen betekent dat de bezorger nog moet bevestigen. Past naar verwachting gebruikt richtmaten en is geen garantie. Past volgens de opgegeven maten betekent dat jouw maten binnen de maten van de bezorger vallen.',
    en: 'Needs a check means the courier still has to confirm. Expected to fit uses guide sizes and is not a guarantee. Fits the measurements you entered means your sizes fall within the courier’s sizes.',
  },
  carryTitle: { nl: 'Tillen en trappen', en: 'Lifting and stairs' },
  carryBody: {
    nl: 'De bezorger kiest zelf: ik neem het mee, de klant zorgt ervoor, of eerst overleggen. Een tweede persoon, een trap of montage zit daar niet automatisch bij. Spreek dat af voordat de rit doorgaat.',
    en: 'The courier chooses: I will carry it, the customer handles it, or discuss first. A second person, stairs or assembly is not included automatically. Agree that before the trip goes ahead.',
  },
  buyTitle: { nl: 'Gekocht op een andere site', en: 'Bought on another site' },
  buyBody: {
    nl: 'Een bank die je ergens anders koopt, blijft een rit tussen het ophaaladres en het afleveradres. HomeCheff zet die bank niet te koop en maakt geen afspraak met de verkoper. Jij vult beide adressen in.',
    en: 'A sofa you buy somewhere else remains a trip between the pickup address and the drop-off address. HomeCheff does not list that sofa for sale and does not make an arrangement with the seller. You enter both addresses.',
  },
  coolTitle: { nl: 'Geen koeltransport en geen verzekerd bedrag', en: 'No refrigerated transport and no insured amount' },
  coolBody: {
    nl: 'Het vinkje actieve koeling filtert bezorgers die koeling aanbieden. Het is geen koelketen en geen gespecialiseerd vervoer. Deze pagina noemt geen verzekerd bedrag. Schade of een probleem meld je via je eigen aanvraag of via contact.',
    en: 'The active-cooling tick filters couriers who offer cooling. It is not a cold chain and not specialist transport. This page states no insured amount. You report damage or a problem through your own request or through contact.',
  },
  closedTitle: { nl: 'Als Transport niet op het formulier staat', en: 'When Transport is not on the form' },
  closedBody: {
    nl: 'Transport is niet altijd zichtbaar. Staat alleen Pakket, dan kun je op dat moment geen grote lading aanvragen. De pagina blijft de uitleg. Het formulier bepaalt of de keuze openstaat.',
    en: 'Transport is not always visible. If only Parcel is shown, you cannot request a large load at that moment. The page remains the explanation. The form decides whether the choice is open.',
  },
  ...steps,
  mistakesBody: {
    nl: 'Een meubel dat niet in de maten past, wordt niet alsnog aangenomen. Er is geen verhuislift, geen montageploeg en geen landelijke garantie.',
    en: 'Furniture that does not fit the measurements is not accepted anyway. There is no lift, no assembly crew and no nationwide guarantee.',
  },
  cta: { nl: 'Open de aanvraagpagina', en: 'Open the request page' },
  ctaSub: { nl: 'Of een lading past, zie je alleen wanneer bezorging openstaat en Transport op het formulier staat. Verstuur geen aanvraag om alleen te kijken hoe de pagina werkt.', en: 'You see whether a load fits only when delivery is open and Transport is on the form. Do not send a request only to see how the page works.' },
  linkRequest: { nl: 'Bezorging aanvragen', en: 'Request a delivery' },
  linkParcel: { nl: 'Eerst een pakket', en: 'A parcel first' },
  linkHub: { nl: 'Terug naar de keuze', en: 'Back to the choice' },
};

export const businessDeliveryPage: Record<string, Bi> = {
  metaTitle: { nl: 'Een losse zakelijke bezorging', en: 'A one-off business delivery' },
  metaDescription: {
    nl: 'Een maker, winkel of klein bedrijf vraagt een losse bezorging aan tussen twee adressen. Dat is geen webshopkoppeling en geen vaste route.',
    en: 'A maker, shop or small business requests a one-off delivery between two addresses. That is not a webshop connection and not a fixed route.',
  },
  title: { nl: 'Een losse zakelijke bezorging', en: 'A one-off business delivery' },
  intro: {
    nl: 'Een maker, winkel of klein bedrijf gebruikt hetzelfde formulier als een particulier. Je vult het ophaaladres, het afleveradres, het moment, het gewicht en de maten in. Er is geen aparte zakelijke contractpagina.',
    en: 'A maker, shop or small business uses the same form as a private customer. You enter the pickup address, the drop-off address, the time, the weight and the measurements. There is no separate business-contract page.',
  },
  sameTitle: { nl: 'Hetzelfde formulier', en: 'The same form' },
  sameBody: {
    nl: 'De rit is eenmalig. HomeCheff koppelt geen webshop, plant geen vaste route en levert geen verzendlabel. Een pakket tussen je winkel en een klant is een koeriersrit, geen contract met een pakketdienst.',
    en: 'The trip is one-off. HomeCheff connects no webshop, plans no fixed route and supplies no shipping label. A parcel between your shop and a customer is a courier trip, not a contract with a parcel service.',
  },
  makerTitle: { nl: 'Verkopen op HomeCheff', en: 'Selling on HomeCheff' },
  makerBody: {
    nl: 'Wil je je eigen eten of product verkopen, dan gebruik je de verkooppagina’s. Bezorging bij zo’n bestelling kan in de checkout staan als jij dat aanbiedt. Deze pagina is voor een rit zonder product op HomeCheff.',
    en: 'If you want to sell your own food or product, you use the selling pages. Delivery on such an order can appear in checkout when you offer it. This page is for a trip without a product on HomeCheff.',
  },
  companyTitle: { nl: 'Zelf een bezorgbedrijf', en: 'You are a delivery company' },
  companyBody: {
    nl: 'Zoek je opdrachten voor je eigen bezorgbedrijf, dan is dit niet de aanvraagpagina. Lees de uitleg voor bezorgbedrijven en meld het bedrijf aan via de bestaande aanmelding.',
    en: 'If you are looking for jobs for your own delivery company, this is not the request page. Read the explanation for delivery companies and register the company through the existing signup.',
  },
  ...steps,
  mistakesBody: {
    nl: 'Een losse rit is geen personeel, geen vaste klantroute en geen belofte dat er een bezorger vrij is.',
    en: 'A one-off trip is not staff, not a fixed customer route and not a promise that a courier is free.',
  },
  cta: { nl: 'Open de aanvraagpagina', en: 'Open the request page' },
  ctaSub: { nl: 'Het formulier staat er wanneer bezorging openstaat. Er is geen aparte betaling voor bedrijven.', en: 'The form is there when delivery is open. There is no separate payment for businesses.' },
  linkRequest: { nl: 'Bezorging aanvragen', en: 'Request a delivery' },
  linkSell: { nl: 'Verkopen vanuit huis', en: 'Sell from home' },
  linkCompany: { nl: 'Ik heb een bezorgbedrijf', en: 'I have a delivery company' },
  linkHub: { nl: 'Alle bezorgkeuzes', en: 'All delivery choices' },
};

export const deliveryCompanyPage: Record<string, Bi> = {
  metaTitle: { nl: 'Sluit jouw bezorgbedrijf aan', en: 'Connect your delivery company' },
  metaDescription: {
    nl: 'Een bestaand bezorgbedrijf leest hier hoe het opdrachten kan ontvangen. De aanmelding blijft de bestaande pagina. Geen vacature en geen gegarandeerde ritten.',
    en: 'An existing delivery company reads here how it can receive jobs. Signup stays the existing page. Not a vacancy and not guaranteed trips.',
  },
  title: { nl: 'Sluit jouw bezorgbedrijf aan', en: 'Connect your delivery company' },
  intro: {
    nl: 'Heb je al een lokaal bezorgbedrijf, dan meld je dat bedrijf aan zodat het opdrachten kan ontvangen en eigen chauffeurs inzet. Deze pagina is de openbare uitleg. De aanmelding zelf staat op een privépade en hoort niet in de zoekresultaten.',
    en: 'If you already run a local delivery company, you register that company so it can receive jobs and use its own drivers. This page is the public explanation. The signup itself sits on a private path and does not belong in search results.',
  },
  nowTitle: { nl: 'Wat je nu kunt doen', en: 'What you can do now' },
  nowBody: {
    nl: 'Je meldt het bedrijf aan, kiest op dat scherm fiets, e-bike, brommer of scooter, of auto, en zet dagen met ochtend, middag of avond. Daarna kan het bedrijf opdrachten ontvangen. Of er een opdracht is, hangt af van een echte aanvraag.',
    en: 'You register the company, choose a bike, e-bike, moped or scooter, or car on that screen, and set days with morning, afternoon or evening. The company can then receive jobs. Whether there is a job depends on a real request.',
  },
  notTitle: { nl: 'Wat hier niet bij zit', en: 'What is not included' },
  notBody: {
    nl: 'Dit is geen vacature, geen werkgeverschap en geen gegarandeerd aantal ritten. HomeCheff beheert hier geen meerdere vestigingen, geen vaste lijnroute en geen wagenparksoftware. Een particulier die zelf wil rijden, meldt zich aan als bezorger.',
    en: 'This is not a vacancy, not employment and not a guaranteed number of trips. HomeCheff does not manage several branches, a fixed line route or fleet software here. A private person who wants to drive signs up as a courier.',
  },
  payTitle: { nl: 'Vergoeding', en: 'Payment' },
  payBody: {
    nl: 'Van een afgesproken bezorgprijs houdt HomeCheff 12 procent in. Het bedrijf ontvangt 88 procent. Dat is geen salaris en geen vaste uitbetaaldatum. De voertuigen en chauffeurs zijn van het bedrijf.',
    en: 'Of an agreed delivery price, HomeCheff keeps 12 percent. The company receives 88 percent. That is not a salary and not a fixed payout date. The vehicles and drivers belong to the company.',
  },
  ...steps,
  mistakesBody: {
    nl: 'Een openbare uitleg is geen aanmelding. Zonder echte opdracht is er geen rit. Zoeken op transportopdrachten levert hier geen gegarandeerde lijst met werk.',
    en: 'A public explanation is not a signup. Without a real request there is no trip. Searching for transport jobs does not produce a guaranteed list of work here.',
  },
  cta: { nl: 'Naar de bestaande aanmelding', en: 'Go to the existing signup' },
  ctaSub: { nl: 'De aanmelding bestond al. Deze pagina maakt die uitleg vindbaar.', en: 'The signup already existed. This page makes that explanation findable.' },
  linkSignup: { nl: 'Bezorgbedrijf aanmelden', en: 'Register a delivery company' },
  linkCourier: { nl: 'Ik ben een particulier', en: 'I am a private courier' },
  linkHub: { nl: 'Opdrachten voor klanten', en: 'Jobs for customers' },
};

export const DELIVERY_SEARCH_INTENT_SOURCES = {
  deliveryChoicePage,
  furnitureDeliveryPage,
  businessDeliveryPage,
  deliveryCompanyPage,
} as const;
