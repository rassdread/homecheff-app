import type { MarketplaceCategory, PriceModel } from '@prisma/client';
import type { FulfillmentOptionKey } from './listing-taxonomy';
import { taxonomyLabelKey } from './taxonomy-i18n';
import { legacySpecializationToTaxonomyId } from './taxonomy-migrate';

/** V3 entry flow — human-friendly category labels */
export const MARKETPLACE_ENTRY_CATEGORY_KEY: Record<MarketplaceCategory, string> = {
  CREATE: 'marketplace.entryCategories.create',
  GROW: 'marketplace.entryCategories.grow',
  DESIGN: 'marketplace.entryCategories.design',
  ARTISTIC_SERVICE: 'marketplace.entryCategories.artisticService',
  PRACTICAL_SERVICE: 'marketplace.entryCategories.practicalService',
  KNOWLEDGE: 'marketplace.entryCategories.knowledge',
};

/** Legacy/internal category keys (summary, form) */
export const MARKETPLACE_CATEGORY_KEY: Record<MarketplaceCategory, string> = {
  CREATE: 'marketplace.categories.create',
  GROW: 'marketplace.categories.grow',
  DESIGN: 'marketplace.categories.design',
  ARTISTIC_SERVICE: 'marketplace.categories.artisticService',
  PRACTICAL_SERVICE: 'marketplace.categories.practicalService',
  KNOWLEDGE: 'marketplace.categories.knowledge',
};

const SPECIALIZATION_NS: Record<MarketplaceCategory, string> = {
  CREATE: 'create',
  GROW: 'grow',
  DESIGN: 'design',
  ARTISTIC_SERVICE: 'artisticService',
  PRACTICAL_SERVICE: 'practicalService',
  KNOWLEDGE: 'knowledge',
};

/** Resolve label key for canonical taxonomy id or legacy flat slug */
export function specializationI18nKey(
  category: MarketplaceCategory,
  slugOrId: string,
): string {
  if (slugOrId.includes('.')) {
    return taxonomyLabelKey(slugOrId);
  }
  const canonical = legacySpecializationToTaxonomyId(slugOrId);
  if (canonical) {
    return taxonomyLabelKey(canonical);
  }
  return `marketplace.specializations.${SPECIALIZATION_NS[category]}.${slugOrId}`;
}

/** @deprecated Use specializationI18nKey */
export function subcategoryI18nKey(
  category: MarketplaceCategory,
  slug: string,
): string {
  return specializationI18nKey(category, slug);
}

export const PRICE_MODEL_KEY: Record<PriceModel, string> = {
  FIXED: 'marketplace.priceModel.fixed',
  ON_REQUEST: 'marketplace.priceModel.onRequest',
  FROM_PRICE: 'marketplace.priceModel.fromPrice',
  HOURLY: 'marketplace.priceModel.hourly',
  DAILY: 'marketplace.priceModel.daily',
  VOLUNTARY: 'marketplace.priceModel.voluntary',
};

export const FULFILLMENT_I18N_KEY: Record<FulfillmentOptionKey, string> = {
  pickup: 'marketplace.fulfillment.pickup',
  delivery: 'marketplace.fulfillment.delivery',
  shipping: 'marketplace.fulfillment.shipping',
  digital: 'marketplace.fulfillment.digital',
  onSiteClient: 'marketplace.fulfillment.onSiteClient',
  onSiteProvider: 'marketplace.fulfillment.onSiteProvider',
};

export const MARKETPLACE_ERROR_KEYS = {
  paymentMethodRequired: 'marketplace.errors.paymentMethodRequired',
  titleDescriptionRequired: 'marketplace.errors.titleDescriptionRequired',
  photosRequired: 'marketplace.errors.photosRequired',
  invalidPrice: 'marketplace.errors.invalidPrice',
  placeNameRequired: 'marketplace.errors.placeNameRequired',
  locationRequired: 'marketplace.errors.locationRequired',
  locationCoordsRequired: 'marketplace.errors.locationCoordsRequired',
  saveFailed: 'marketplace.errors.saveFailed',
  invalidFields: 'marketplace.errors.invalidFields',
  validPhotoUrlRequired: 'marketplace.errors.validPhotoUrlRequired',
  priceInvalidContact: 'marketplace.errors.priceInvalidContact',
  priceMissingOrInvalid: 'marketplace.errors.priceMissingOrInvalid',
  specializationsRequired: 'marketplace.errors.specializationsRequired',
  barterAcceptedRequired: 'marketplace.errors.barterAcceptedRequired',
  invalidStock: 'marketplace.errors.invalidStock',
  stockRequired: 'marketplace.errors.stockRequired',
  stockNotSaved: 'marketplace.errors.stockNotSaved',
} as const;
