import type { Metadata } from 'next';
import { MAIN_DOMAIN } from '@/lib/seo/constants';
import { deliveryPublicLanguages } from '@/lib/seo/delivery-public';

export const DELIVERY_REQUEST_PATHS = {
  nl: '/bezorging/aanvragen',
  en: '/en/request-a-delivery',
} as const;

export function deliveryRequestMetadata(lang: 'nl' | 'en', privateView: boolean): Metadata {
  const path = DELIVERY_REQUEST_PATHS[lang];
  const title =
    lang === 'nl'
      ? 'Bezorging aanvragen: ophalen en afleveren'
      : 'Request a delivery: pickup and drop-off';
  const description =
    lang === 'nl'
      ? 'Vraag een losse bezorging aan tussen twee adressen wanneer bezorging openstaat. Pakket is de gewone keuze. Transport alleen als dat op het formulier staat. Een moment is geen gegarandeerde aankomst.'
      : 'Request a separate delivery between two addresses when delivery is open. Parcel is the ordinary choice. Transport only when it is on the form. A time is not a guaranteed arrival.';
  return {
    title,
    description,
    alternates: {
      canonical: `${MAIN_DOMAIN}${path}`,
      languages: deliveryPublicLanguages(DELIVERY_REQUEST_PATHS),
    },
    openGraph: {
      title,
      description,
      url: `${MAIN_DOMAIN}${path}`,
      siteName: 'HomeCheff',
      type: 'website',
    },
    twitter: { card: 'summary_large_image', title, description },
    robots: privateView ? { index: false, follow: false } : { index: true, follow: true },
  };
}
