import type { Metadata } from 'next';
import { PublicDiscoveryList } from '@/components/seo/PublicDiscoveryList';
import { MAIN_DOMAIN, seoHreflangLanguagesOnEu } from '@/lib/seo/metadata';
import { publicDiscoveryPage, publicOfferIndexPath } from '@/lib/seo/public-discovery';
import { listPublicOfferPage, type DiscoveryLink } from '@/lib/seo/public-discovery-query';

export const dynamic = 'force-dynamic';

type Props = {
  searchParams?: { page?: string | string[] };
};

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const page = publicDiscoveryPage(searchParams?.page);
  const path = publicOfferIndexPath(page);
  return {
    title: page > 1 ? `Openbaar aanbod (${page})` : 'Openbaar aanbod',
    description:
      'Publieke aanbiedingen op HomeCheff. Elk aanbod heeft een eigen pagina, ook buiten de eerste feedweergave.',
    alternates: {
      canonical: `${MAIN_DOMAIN}${path}`,
      languages: seoHreflangLanguagesOnEu(path),
    },
    robots: { index: true, follow: true },
  };
}

export default async function PublicOffersPage({ searchParams }: Props) {
  const page = publicDiscoveryPage(searchParams?.page);
  let result: { items: DiscoveryLink[]; total: number; pageCount: number } = {
    items: [],
    total: 0,
    pageCount: 1,
  };
  try {
    result = await listPublicOfferPage(page);
  } catch (error) {
    console.error('[aanbod] public offer index failed', error);
  }
  const safePage = Math.min(page, result.pageCount);
  const data = safePage === page ? result : await listPublicOfferPage(safePage).catch(() => result);
  return (
    <PublicDiscoveryList
      title="Openbaar aanbod"
      intro="Dit zijn publieke aanbiedingen op HomeCheff. De lijst volgt geen locatiefilter en blijft beschikbaar naast de feed."
      items={data.items}
      page={safePage}
      pageCount={data.pageCount}
      pageHref={publicOfferIndexPath}
      empty="Er staat nu geen openbaar aanbod online."
    />
  );
}
