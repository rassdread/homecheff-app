import Link from 'next/link';
import { MAIN_DOMAIN } from '@/lib/seo/constants';
import { PUBLIC_DISCOVERY_PAGE_SIZE } from '@/lib/seo/public-discovery';
import type { DiscoveryLink } from '@/lib/seo/public-discovery-query';

export function PublicDiscoveryList({
  title,
  intro,
  items,
  page,
  pageCount,
  pageHref,
  empty,
}: {
  title: string;
  intro: string;
  items: DiscoveryLink[];
  page: number;
  pageCount: number;
  pageHref: (page: number) => string;
  empty: string;
}) {
  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: title,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: (page - 1) * PUBLIC_DISCOVERY_PAGE_SIZE + index + 1,
      name: item.title,
      url: `${MAIN_DOMAIN}${item.href}`,
    })),
  };

  const pageLinkClass =
    'inline-flex min-h-[44px] items-center rounded-md px-2 underline scroll-mb-[calc(6.5rem+env(safe-area-inset-bottom,0px))] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800';

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 pb-[calc(9rem+env(safe-area-inset-bottom,0px))]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }} />
      <h1 className="text-2xl font-semibold text-gray-900">{title}</h1>
      <p className="mt-2 text-sm leading-relaxed text-gray-700">{intro}</p>
      {items.length === 0 ? (
        <p className="mt-6 text-sm text-gray-600">{empty}</p>
      ) : (
        <ul className="mt-6 space-y-2">
          {items.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="text-emerald-800 underline-offset-2 hover:underline">
                {item.title}
              </Link>
            </li>
          ))}
        </ul>
      )}
      {pageCount > 1 ? (
        <nav
          className="sticky bottom-[calc(6.5rem+env(safe-area-inset-bottom,0px))] z-[70] mt-8 flex items-center gap-4 bg-white/95 py-2 text-sm backdrop-blur-sm"
          aria-label="Pagina's"
        >
          {page > 1 ? (
            <Link href={pageHref(page - 1)} rel="prev" className={pageLinkClass}>
              Vorige
            </Link>
          ) : null}
          <span>
            {page} / {pageCount}
          </span>
          {page < pageCount ? (
            <Link href={pageHref(page + 1)} rel="next" className={pageLinkClass}>
              Volgende
            </Link>
          ) : null}
        </nav>
      ) : null}
    </main>
  );
}
