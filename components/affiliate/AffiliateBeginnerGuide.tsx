import Link from 'next/link';

/**
 * Beginner explanation on /affiliate.
 * Duration follows the live rule: commission continues while qualifying paid use continues.
 * No 12-month cap, no pay-per-click, no Amazon programme, no guaranteed income.
 */
export default function AffiliateBeginnerGuide({ lang }: { lang: 'nl' | 'en' }) {
  const nl = lang === 'nl';
  return (
    <section className="border-b border-slate-200 bg-white px-4 py-10">
      <div className="mx-auto max-w-3xl space-y-8">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">
            {nl ? 'Affiliate marketing beginnen' : 'Start with affiliate marketing'}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-700">
            {nl
              ? 'Affiliate betekent hier: jij brengt iemand naar HomeCheff. Commissie ontstaat wanneer die persoon daarna kwalificerend betaald gebruikmaakt van een HomeCheff-dienst. Een klik, een like of een aanmelding alleen levert geen commissie op. Geen kwalificerende betaling, geen commissie. Een terugbetaling kan de commissie op die transactie terugdraaien.'
              : 'Affiliate here means: you bring someone to HomeCheff. Commission arises when that person later makes qualifying paid use of a HomeCheff service. A click, a like or a signup alone does not pay. No qualifying payment, no commission. A refund can reverse the commission on that transaction.'}
          </p>
        </div>
        <div>
          <h2 className="text-xl font-semibold text-slate-900">
            {nl ? 'Hoe lang loopt de commissie?' : 'How long does commission run?'}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-700">
            {nl
              ? 'Zolang die klant kwalificerende betaalde HomeCheff-producten blijft gebruiken. Stopt dat betaalde gebruik, dan stopt ook de commissie daarop. Er is geen vaste einddatum. Er is ook geen gegarandeerd inkomen. Dit is het HomeCheff-programma, niet een Amazon- of ander extern affiliateprogramma.'
              : 'For as long as that customer keeps using qualifying paid HomeCheff products. When that paid use stops, commission on it stops too. There is no fixed end date. There is also no guaranteed income. This is the HomeCheff programme, not an Amazon or other external affiliate programme.'}
          </p>
        </div>
        <div>
          <h2 className="text-xl font-semibold text-slate-900">
            {nl ? 'Een klein netwerk is genoeg om te starten' : 'A small network is enough to start'}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-700">
            {nl
              ? 'Je hebt geen groot volgersaantal nodig. Stuur je persoonlijke link naar mensen die je kent: een maker, een vereniging, een buurtgroep of een bedrijf dat HomeCheff kan gebruiken. Op social media werkt hetzelfde: leg uit wat HomeCheff is en voor wie het past. Bereik is geen inkomen. Alleen kwalificerend betaald gebruik telt.'
              : 'You do not need a large following. Send your personal link to people you know: a maker, a club, a neighbourhood group or a business that can use HomeCheff. Social works the same way: explain what HomeCheff is and who it fits. Reach is not income. Only qualifying paid use counts.'}
          </p>
        </div>
        <div>
          <h2 className="text-xl font-semibold text-slate-900">
            {nl ? 'Eerste actie' : 'First action'}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-700">
            {nl
              ? 'Meld je aan, pak je link en stuur die naar één persoon of één bedrijf waarvan je weet dat het aanbod past. Wil je eerst begrijpen welke verdienroute bij je past, naast affiliate? Lees de gids Bijverdienen vanuit huis.'
              : 'Sign up, take your link and send it to one person or one business you know the offer fits. Want to see which earning route fits you, besides affiliate? Read the side-income guide.'}
          </p>
          <p className="mt-4">
            <Link href="/bijverdienen-vanuit-huis" className="font-medium text-emerald-800 underline-offset-2 hover:underline">
              {nl ? 'Bijverdienen vanuit huis' : 'Side income from home'}
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
