import Link from 'next/link';

const COPY = {
  nl: {
    kicker: 'Losse bezorging',
    title: 'Bezorging aanvragen',
    lead: 'Je laat iets ophalen op het ene adres en afleveren op het andere, ook zonder een product op HomeCheff te kopen. Je vult beide adressen, een gewenst ophaalmoment, het gewicht en de maten in. Staat Transport op het formulier, dan kies je dat voor een grote lading.',
    confirm: 'Het formulier verschijnt wanneer bezorging voor jou openstaat. In een gesloten periode staat er dat bezorging nog niet beschikbaar is en kun je geen rit aanvragen. Een gewenst moment is een verzoek, geen gegarandeerde aankomst. Een rit is pas bevestigd als een passende bezorger vrij is.',
    price: 'Bij een pakket zie je de prijs die uit de instellingen van die bezorger komt. Bij Transport stuur je zelf een voorstel; de rit gaat pas door als dat voorstel wordt geaccepteerd.',
    request: 'Naar de aanvraag',
    hub: 'Uitleg over ophalen en bezorgen',
    courier: 'Zelf bezorgen',
    company: 'Ik heb een bezorgbedrijf',
  },
  en: {
    kicker: 'A separate delivery',
    title: 'Request a delivery',
    lead: 'You have something picked up at one address and dropped off at another, without buying a product on HomeCheff. You enter both addresses, a preferred pickup time, the weight and the measurements. When the form shows Transport, you choose that for a large load.',
    confirm: 'The form appears when delivery is open for you. In a closed period the page says delivery is not available yet and you cannot request a trip. A preferred time is a request, not a guaranteed arrival. A trip is confirmed only when a fitting courier is free.',
    price: 'For a parcel you see the price that comes from that courier’s settings. For Transport you send your own proposal; the trip proceeds only when that proposal is accepted.',
    request: 'Go to the request',
    hub: 'How pickup and delivery works',
    courier: 'Deliver yourself',
    company: 'I have a delivery company',
  },
} as const;

export default function DeliveryRequestPublicIntro({ lang }: { lang: 'nl' | 'en' }) {
  const copy = COPY[lang];
  const hub = lang === 'en' ? '/en/pickup-and-delivery' : '/bezorging';
  const courier = lang === 'en' ? '/en/become-a-delivery-driver' : '/bezorger-worden';
  const company = lang === 'en' ? '/en/delivery-company' : '/bezorgbedrijf';
  return (
    <header className="mx-auto max-w-xl px-4 pt-8">
      <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">{copy.kicker}</p>
      <h1 className="mt-2 text-3xl font-bold text-gray-900">{copy.title}</h1>
      <p className="mt-3 text-base leading-relaxed text-gray-700">{copy.lead}</p>
      <p className="mt-3 text-sm leading-relaxed text-gray-700">{copy.confirm}</p>
      <p className="mt-3 text-sm leading-relaxed text-gray-700">{copy.price}</p>
      <nav className="mt-4 flex flex-col gap-2 text-sm font-semibold text-emerald-800" aria-label={copy.title}>
        <a href="#bezorgaanvraag">{copy.request}</a>
        <Link href={hub}>{copy.hub}</Link>
        <Link href={courier}>{copy.courier}</Link>
        <Link href={company}>{copy.company}</Link>
      </nav>
    </header>
  );
}
