import Link from "next/link";
import JsonLdScript from "@/components/seo/JsonLdScript";
import { ArrowLeft } from "lucide-react";
import {
  HOMECHEFF_SEO_HUB_SECTIONS,
  SEO_HUB_CANONICAL_EN,
  SEO_HUB_CANONICAL_NL,
  getSeoPageById,
  getSeoPagePath,
} from "@/lib/seo/homecheffSeoPages";
import { MAIN_DOMAIN } from "@/lib/seo/metadata";
import { getPillarHubSection, getSeoHubProgrammaticSections } from "@/lib/i18n/translations";

export default function HomecheffSeoHub({ locale }: { locale: "nl" | "en" }) {
  const isNl = locale === "nl";
  const canonical = isNl ? SEO_HUB_CANONICAL_NL : SEO_HUB_CANONICAL_EN;
  const otherHub = isNl ? "/en/seo-hub" : "/seo-hub";
  const programmaticSections = getSeoHubProgrammaticSections(locale);
  const pillarSection = getPillarHubSection(locale);

  const webPageLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: isNl ? "Onderwerpen en gidsen | HomeCheff" : "Guides and topics | HomeCheff",
    description: isNl
      ? "Overzicht van HomeCheff-gidsen: persoonlijk vakmanschap, lokaal verdienen, buurthulp en community, eten is één categorie."
      : "Overview of HomeCheff guides: personal craftsmanship, earn locally, neighbour help and community, food is one category.",
    url: canonical,
    inLanguage: isNl ? "nl-NL" : "en-US",
    isPartOf: { "@type": "WebSite", name: "HomeCheff", url: MAIN_DOMAIN },
  };

  return (
    <>
      <JsonLdScript id="seo-hub-webpage-ld" data={webPageLd} />
      <main className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-blue-50">
        <div className="container mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:py-14">
          <Link
            href="/"
            className="mb-8 inline-flex items-center text-sm font-medium text-emerald-700 hover:text-emerald-800"
          >
            <ArrowLeft className="mr-2 h-4 w-4" aria-hidden />
            {isNl ? "Terug naar home" : "Back to home"}
          </Link>

          <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            {isNl ? "Onderwerpen en gidsen" : "Guides and topics"}
          </h1>
          <p className="mt-4 text-lg text-gray-700">
            {isNl
              ? "HomeCheff is het digitale thuis van persoonlijk vakmanschap. Kies een kernonderwerp, eten is één categorie naast tuin, creaties, diensten en buurthulp."
              : "HomeCheff is the digital home of personal craftsmanship. Pick a core topic, food is one category alongside garden, creations, services and neighbour help."}
          </p>

          <section className="mt-10">
            <h2 className="text-xl font-semibold text-gray-900">
              {isNl ? "Kies op wat je wilt doen" : "Choose what you want to do"}
            </h2>
            <ul className="mt-4 space-y-2 text-emerald-800">
              {(isNl
                ? [
                    ["/bijverdienen-vanuit-huis", "Bijverdienen vanuit huis"],
                    ["/verkopen-vanuit-huis", "Verkopen vanuit huis"],
                    ["/affiliate", "Promoten via affiliate"],
                    ["/bezorging", "Iets laten ophalen"],
                    ["/bezorger-worden", "Bezorgen"],
                    ["/bezorgbedrijf", "Bezorgbedrijf aansluiten"],
                    ["/studio", "Content maken in Studio"],
                    ["/growth", "Klanten vinden"],
                    ["/?chip=sale#homecheff-feed", "Eten, cadeaus en lokaal aanbod zoeken"],
                  ]
                : [
                    ["/bijverdienen-vanuit-huis", "Side income from home"],
                    ["/verkopen-vanuit-huis", "Sell from home"],
                    ["/affiliate", "Promote through affiliate"],
                    ["/en/pickup-and-delivery", "Have something picked up"],
                    ["/en/become-a-delivery-driver", "Deliver"],
                    ["/en/delivery-company", "Connect a delivery company"],
                    ["/studio", "Make content in Studio"],
                    ["/growth", "Find customers"],
                    ["/?chip=sale#homecheff-feed", "Find food, gifts and local offers"],
                  ]
              ).map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="hover:underline">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <div className="mt-10 space-y-12">
            <section>
              <h2 className="text-xl font-semibold text-gray-900">
                {pillarSection.title}
              </h2>
              <ul className="mt-4 space-y-2 text-emerald-800">
                {pillarSection.links.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="hover:underline">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
            <section>
              <h2 className="text-xl font-semibold text-gray-900">
                {isNl ? "Ecosysteem op HomeCheff" : "HomeCheff ecosystem"}
              </h2>
              <ul className="mt-4 space-y-2 text-emerald-800">
                <li>
                  <Link href="/gemeenschap/keuken" className="hover:underline">
                    {isNl ? "Keuken & eten" : "Kitchen & food"}
                  </Link>
                </li>
                <li>
                  <Link href="/gemeenschap/tuin" className="hover:underline">
                    {isNl ? "Tuin & oogst" : "Garden & harvest"}
                  </Link>
                </li>
                <li>
                  <Link href="/gemeenschap/studio" className="hover:underline">
                    {isNl ? "Studio & creaties" : "Studio & creations"}
                  </Link>
                </li>
                <li>
                  <Link href="/gemeenschap/inspiratie" className="hover:underline">
                    {isNl ? "Inspiratie" : "Inspiration"}
                  </Link>
                </li>
                <li>
                  <Link href="/gemeenschap/community" className="hover:underline">
                    {isNl ? "Community & HCP" : "Community & HCP"}
                  </Link>
                </li>
                <li>
                  <Link href="/faq" className="hover:underline">
                    {isNl ? "Veelgestelde vragen" : "FAQ"}
                  </Link>
                </li>
              </ul>
            </section>
            <section>
              <h2 className="text-xl font-semibold text-gray-900">
                {isNl ? "Governance & vertrouwen" : "Governance & trust"}
              </h2>
              <ul className="mt-4 space-y-2 text-emerald-800">
                <li>
                  <Link href="/constitution" className="hover:underline">
                    {isNl ? "Constitution" : "Constitution"}
                  </Link>
                </li>
                <li>
                  <Link href="/manifest" className="hover:underline">
                    Manifest
                  </Link>
                </li>
                <li>
                  <Link href="/docs" className="hover:underline">
                    {isNl ? "Open documentatie" : "Open documentation"}
                  </Link>
                </li>
                <li>
                  <Link href="/trust" className="hover:underline">
                    Trust
                  </Link>
                </li>
                <li>
                  <Link href="/evidence" className="hover:underline">
                    {isNl ? "Platformbewijs" : "Platform evidence"}
                  </Link>
                </li>
              </ul>
            </section>
            {HOMECHEFF_SEO_HUB_SECTIONS.map((section) => (
              <section key={section.id}>
                <h2 className="text-xl font-semibold text-gray-900">
                  {isNl ? section.titleNl : section.titleEn}
                </h2>
                <ul className="mt-4 space-y-2 text-emerald-800">
                  {section.pageIds.map((id) => {
                    const p = getSeoPageById(id);
                    if (!p) return null;
                    const path = getSeoPagePath(p, locale);
                    const title = (isNl ? p.nl : p.en).h1;
                    return (
                      <li key={id}>
                        <Link href={path} className="hover:underline">
                          {title}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}

            {programmaticSections.map((section) => (
              <section key={section.title}>
                <h2 className="text-xl font-semibold text-gray-900">
                  {section.title}
                </h2>
                <ul className="mt-4 space-y-2 text-emerald-800">
                  {section.links.map((item) => (
                    <li key={item.href}>
                      <Link href={item.href} className="hover:underline">
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <div className="mt-14 border-t border-gray-200 pt-8 text-sm text-gray-600">
            <p>
              {isNl ? "Engelse versie:" : "Dutch version:"}{" "}
              <Link href={otherHub} className="font-medium text-emerald-700 hover:underline">
                {isNl ? "Guides (English)" : "Gidsen (Nederlands)"}
              </Link>
            </p>
            <p className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
              <Link href="/?chip=sale#homecheff-feed" className="text-emerald-700 hover:underline">
                {isNl ? "Dorpsplein" : "Village square"}
              </Link>
              <Link href="/?chip=gezocht#homecheff-feed" className="text-emerald-700 hover:underline">
                {isNl ? "Gezocht" : "Wanted"}
              </Link>
              <Link href="/sell" className="text-emerald-700 hover:underline">
                {isNl ? "Aanbieden" : "Offer"}
              </Link>
              <Link href="/faq" className="text-emerald-700 hover:underline">
                FAQ
              </Link>
              <Link href="/constitution" className="text-emerald-700 hover:underline">
                Constitution
              </Link>
              <Link href="/manifest" className="text-emerald-700 hover:underline">
                {isNl ? "Manifest" : "Manifest"}
              </Link>
              <Link href="/over-ons" className="text-emerald-700 hover:underline">
                {isNl ? "Over ons" : "About"}
              </Link>
              <Link href="/contact" className="text-emerald-700 hover:underline">
                Contact
              </Link>
            </p>
          </div>
        </div>
      </main>
    </>
  );
}
