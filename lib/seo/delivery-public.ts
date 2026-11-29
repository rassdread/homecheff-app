import { MAIN_DOMAIN } from '@/lib/seo/constants';

export const COURIER_PUBLIC_PATHS = {
  nl: '/bezorger-worden',
  en: '/en/become-a-delivery-driver',
} as const;

export const CUSTOMER_PUBLIC_PATHS = {
  nl: '/pakket-laten-bezorgen',
  en: '/en/local-parcel-delivery',
} as const;

export const DELIVERY_HUB_PATHS = {
  nl: '/bezorging',
  en: '/en/pickup-and-delivery',
} as const;

export const FURNITURE_DELIVERY_PATHS = {
  nl: '/meubels-laten-bezorgen',
  en: '/en/furniture-delivery',
} as const;

export const BUSINESS_DELIVERY_PATHS = {
  nl: '/zakelijke-bezorging',
  en: '/en/business-local-delivery',
} as const;

export const DELIVERY_COMPANY_PATHS = {
  nl: '/bezorgbedrijf',
  en: '/en/delivery-company',
} as const;

export const DELIVERY_REQUEST_PUBLIC_PATHS = {
  nl: '/bezorging/aanvragen',
  en: '/en/request-a-delivery',
} as const;

export const DELIVERY_PUBLIC_PATH_PAIRS = [
  COURIER_PUBLIC_PATHS,
  CUSTOMER_PUBLIC_PATHS,
  DELIVERY_HUB_PATHS,
  FURNITURE_DELIVERY_PATHS,
  BUSINESS_DELIVERY_PATHS,
  DELIVERY_COMPANY_PATHS,
  DELIVERY_REQUEST_PUBLIC_PATHS,
] as const;

/** Cookieless crawlers get the language of the URL, not a guessed country. */
export const PUBLIC_DELIVERY_PATH_LANGUAGE: Record<string, 'nl' | 'en'> = Object.fromEntries(
  DELIVERY_PUBLIC_PATH_PAIRS.flatMap((paths) => [
    [paths.nl, 'nl'],
    [paths.en, 'en'],
  ]),
);

export function deliveryPublicLanguages(paths: { nl: string; en: string }): Record<string, string> {
  return {
    'nl-NL': `${MAIN_DOMAIN}${paths.nl}`,
    'en-US': `${MAIN_DOMAIN}${paths.en}`,
    'x-default': `${MAIN_DOMAIN}${paths.en}`,
  };
}
