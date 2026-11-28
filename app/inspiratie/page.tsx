import type { Metadata } from 'next';
import { PublicDiscoveryList } from '@/components/seo/PublicDiscoveryList';
import { MAIN_DOMAIN, seoHreflangLanguagesOnEu } from '@/lib/seo/metadata';
import { publicDiscoveryPage, publicInspirationIndexPath } from '@/lib/seo/public-discovery';
import { listPublicInspirationPage, type DiscoveryLink } from '@/lib/seo/public-discovery-query';

export const dynamic = 'force-dynamic';

type Props = {
  searchParams?: { page?: string | string[] };
};

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const page = publicDiscoveryPage(searchParams?.page);
  const path = publicInspirationIndexPath(page);
  return {
    title: page > 1 ? `Inspiratie (${page})` : 'Inspiratie',
    description:
      'Gepubliceerde inspiratie op HomeCheff. Inspiratie hoeft geen locatie te hebben en heeft een eigen pagina.',
    alternates: {
      canonical: `${MAIN_DOMAIN}${path}`,
      languages: seoHreflangLanguagesOnEu(path),
    },
    robots: { index: true, follow: true },
  };
}

export default async function InspiratieIndexPage({ searchParams }: Props) {
  const page = publicDiscoveryPage(searchParams?.page);
  let result: { items: DiscoveryLink[]; total: number; pageCount: number } = {
    items: [],
    total: 0,
    pageCount: 1,
  };
  try {
    result = await listPublicInspirationPage(page);
  } catch (error) {
    console.error('[inspiratie] public index failed', error);
  }
  const safePage = Math.min(page, result.pageCount);
  const data = safePage === page ? result : await listPublicInspirationPage(safePage).catch(() => result);
  return (
    <PublicDiscoveryList
      title="Inspiratie"
      intro="Gepubliceerde inspiratie-items. Een item hoeft geen locatie te hebben om hier te staan."
      items={data.items}
      page={safePage}
      pageCount={data.pageCount}
      pageHref={publicInspirationIndexPath}
      empty="Er staat nu geen gepubliceerde inspiratie online."
    />
  );
}
