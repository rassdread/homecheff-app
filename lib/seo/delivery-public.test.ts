import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { resolveColdStartLanguage } from '@/lib/locale';
import { COURIER_PUBLIC_PATHS, CUSTOMER_PUBLIC_PATHS, DELIVERY_PUBLIC_PATH_PAIRS, deliveryHrefForLanguage, deliveryLinkHrefsForLanguage } from '@/lib/seo/delivery-public';
import { deliveryRequestMetadata } from '@/lib/seo/deliveryRequestMetadata';
import { businessDeliveryPage, deliveryChoicePage, deliveryCompanyPage, furnitureDeliveryPage } from '@/lib/i18n/deliverySearchIntentSources';

test('cookieless delivery pages follow the URL language', () => {
  assert.equal(resolveColdStartLanguage({ pathname: COURIER_PUBLIC_PATHS.nl, countryCode: 'US' }), 'nl');
  assert.equal(resolveColdStartLanguage({ pathname: '/bezorging', countryCode: 'US' }), 'nl');
  assert.equal(resolveColdStartLanguage({ pathname: '/en/request-a-delivery', countryCode: 'NL' }), 'en');
  assert.equal(resolveColdStartLanguage({ pathname: CUSTOMER_PUBLIC_PATHS.nl }), 'nl');
  assert.equal(resolveColdStartLanguage({ pathname: COURIER_PUBLIC_PATHS.en, countryCode: 'NL' }), 'en');
  assert.equal(resolveColdStartLanguage({ pathname: CUSTOMER_PUBLIC_PATHS.en, countryCode: 'NL' }), 'en');
  assert.equal(resolveColdStartLanguage({ pathname: '/werken-bij', countryCode: 'US' }), 'nl');
  assert.equal(resolveColdStartLanguage({ pathname: '/careers', countryCode: 'NL' }), 'en');
  assert.equal(resolveColdStartLanguage({ pathname: '/faq', countryCode: 'US' }), 'en');
  assert.equal(
    resolveColdStartLanguage({
      pathname: COURIER_PUBLIC_PATHS.nl,
      cookieLanguage: 'en',
      hasExplicitPreference: true,
    }),
    'en',
  );
});

test('public delivery pages are reachable pairs and private screens stay out of the sitemap', () => {
  const sitemap = readFileSync('lib/seo/sitemapXml.ts', 'utf8');
  const robots = readFileSync('app/robots.ts', 'utf8');
  for (const path of DELIVERY_PUBLIC_PATH_PAIRS.flatMap((paths) => [paths.nl, paths.en])) {
    assert.equal(sitemap.includes(`"${path}"`), true, path);
    assert.equal(robots.includes(path), false, path);
  }
  assert.match(robots, /\/delivery\//);
  assert.equal(sitemap.includes('/delivery/dashboard'), false);
  assert.equal(sitemap.includes('/delivery/settings'), false);
  const nl = readFileSync('app/bezorger-worden/page.tsx', 'utf8');
  const en = readFileSync('app/en/become-a-delivery-driver/page.tsx', 'utf8');
  const customerNl = readFileSync('app/pakket-laten-bezorgen/page.tsx', 'utf8');
  const customerEn = readFileSync('app/en/local-parcel-delivery/page.tsx', 'utf8');
  assert.match(nl, /language: 'nl'/);
  assert.match(en, /language: 'en'/);
  assert.match(customerNl, /contentLanguage="nl"/);
  assert.match(customerEn, /contentLanguage="en"/);
  assert.match(readFileSync('app/delivery/dashboard/page.tsx', 'utf8'), /index: false/);
  assert.match(readFileSync('app/delivery/settings/page.tsx', 'utf8'), /index: false/);
  const request = readFileSync('app/bezorging/aanvragen/page.tsx', 'utf8');
  assert.match(readFileSync('components/delivery/DeliveryRequestPublicIntro.tsx', 'utf8'), /Bezorging aanvragen/);
  assert.equal(request.includes('index: false'), false);
  const privateRequest = deliveryRequestMetadata('nl', true);
  const publicRequest = deliveryRequestMetadata('nl', false);
  assert.equal(privateRequest.robots && typeof privateRequest.robots === 'object' && privateRequest.robots.index, false);
  assert.equal(publicRequest.robots && typeof publicRequest.robots === 'object' && publicRequest.robots.index, true);
  assert.match(String(publicRequest.alternates?.canonical), /\/bezorging\/aanvragen$/);
  assert.equal(sitemap.includes('?request='), false);
  assert.equal(sitemap.includes('/delivery/company/signup'), false);
  assert.match(deliveryChoicePage.title.nl, /Laat iets ophalen en bezorgen/);
  assert.match(deliveryChoicePage.priceBody.nl, /12 procent/);
  assert.match(deliveryChoicePage.priceBody.nl, /geen voorbeeldbedrag/);
  assert.match(deliveryCompanyPage.intro.nl, /geen vacature|Geen vacature|niet in de zoekresultaten/);
  assert.match(furnitureDeliveryPage.carryBody.nl, /niet automatisch/);
  assert.match(furnitureDeliveryPage.ctaSub.nl, /wanneer bezorging openstaat/);
  assert.match(businessDeliveryPage.ctaSub.nl, /wanneer bezorging openstaat/);
  assert.match(String(deliveryRequestMetadata('nl', false).description), /wanneer bezorging openstaat/);
  assert.doesNotMatch(String(deliveryRequestMetadata('nl', false).description), /Kies Pakket of Transport/);
  assert.equal(readFileSync('lib/seo/seoLandingBlocks.ts', 'utf8').includes('JobPosting'), false);
  assert.match(readFileSync('app/bezorging/aanvragen/page.tsx', 'utf8'), /lockedLanguage="nl"/);
  assert.match(readFileSync('app/en/request-a-delivery/page.tsx', 'utf8'), /lockedLanguage="en"/);
  assert.equal(deliveryHrefForLanguage('/bezorging/aanvragen', 'en'), '/en/request-a-delivery');
  assert.equal(deliveryHrefForLanguage('/bezorging/aanvragen', 'nl'), '/bezorging/aanvragen');
  assert.equal(deliveryHrefForLanguage('/delivery/signup', 'en'), '/delivery/signup');
  assert.equal(deliveryHrefForLanguage('/delivery/company/signup', 'en'), '/delivery/company/signup');
  assert.deepEqual(
    deliveryLinkHrefsForLanguage(['/pakket-laten-bezorgen', '/en/local-parcel-delivery'], 'en'),
    ['/pakket-laten-bezorgen', '/en/local-parcel-delivery'],
  );
  assert.deepEqual(
    deliveryLinkHrefsForLanguage(['/bezorging/aanvragen'], 'en'),
    ['/en/request-a-delivery'],
  );
});
