import Link from 'next/link';
import { resolveHomepageSsrIdentity } from '@/lib/seo/homepage-ssr-identity';

/**
 * Server HTML for crawlers. The feed itself stays client-rendered and location-aware.
 */
export default async function HomepageCrawlableIntro() {
  const identity = await resolveHomepageSsrIdentity();
  const en = identity.lang === 'en';
  return (
    <section
      data-hc-public-discovery="1"
      className="mx-auto max-w-3xl px-3 pb-2 text-sm leading-relaxed text-[var(--hc-text-secondary)]"
    >
      <p>{identity.definition}</p>
      <nav className="mt-2 flex flex-wrap gap-x-4 gap-y-1" aria-label={en ? 'Public pages' : 'Openbare pagina’s'}>
        <Link href="/aanbod" className="underline-offset-2 hover:underline">
          {en ? 'Public offers' : 'Openbaar aanbod'}
        </Link>
        <Link href="/inspiratie" className="underline-offset-2 hover:underline">
          {en ? 'Inspiration' : 'Inspiratie'}
        </Link>
        <Link href="/wat-is-homecheff" className="underline-offset-2 hover:underline">
          {en ? 'What is HomeCheff' : 'Wat is HomeCheff'}
        </Link>
      </nav>
    </section>
  );
}
