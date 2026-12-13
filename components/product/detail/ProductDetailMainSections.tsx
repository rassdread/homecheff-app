'use client';

import type { ReactNode } from 'react';
import type { MarketplaceCategory } from '@prisma/client';
import type { DiscoveryTrustContract } from '@/lib/discovery/contracts/discovery-trust-contract';
import type { ListingKind } from '@/lib/marketplace/contracts/listing-kind-contract';
import {
  buildDetailUiSectionPlan,
  isDetailUiSectionVisible,
  listingKindToDetailKind,
} from '@/lib/marketplace/detail';
import { deriveListingKind } from '@/lib/marketplace/listing-kind/derive-listing-kind';
import ProductSaleAboutSection from '@/components/product/detail/ProductSaleAboutSection';
import ProductValueExchangeSection from '@/components/product/detail/ProductValueExchangeSection';
import ProductDetailSettlementSection from '@/components/product/detail/ProductDetailSettlementSection';
import ProductDetailAcceptedValuesSection from '@/components/product/detail/ProductDetailAcceptedValuesSection';
import ProductDetailConditionsSection from '@/components/product/detail/ProductDetailConditionsSection';
import ProductDetailTrustBlock from '@/components/product/detail/ProductDetailTrustBlock';
import ProductSaleDomainStory from '@/components/product/detail/ProductSaleDomainStory';
import type { ProductInspirationLink } from '@/components/product/detail/ProductInspirationLinkCard';
import type { ProductSaleDishInfo } from '@/components/product/detail/ProductSaleDomainStory';
import {
  ExchangeSuggestionsDetailBlock,
  ExchangeSuggestionsMobileModule,
} from '@/components/marketplace/exchange-suggestions';
import FoodAllergenListingInfo from '@/components/legal/FoodAllergenListingInfo';
import { buildFoodAllergenContext } from '@/lib/legal/food-allergen-context';
import SellerContributionSection from '@/components/trust/SellerContributionSection';
import ConsumerCommerceDisclosure from '@/components/legal/ConsumerCommerceDisclosure';
import type { ConsumerCommerceContext } from '@/lib/legal/consumer-commerce-context';
import { consumerContextFromProductPayload } from '@/lib/legal/consumer-context-from-product';

type ProductShape = {
  id: string;
  title: string;
  description?: string | null;
  priceCents: number;
  orderMethod?: string;
  acceptHomeCheffPayment?: boolean | null;
  acceptDirectContact?: boolean | null;
  barterOpenness?: string | null;
  priceModel?: string | null;
  acceptedSpecializations?: string[];
  specializations?: string[];
  marketplaceCategory?: MarketplaceCategory | null;
  subcategory?: string | null;
  listingIntent?: string | null;
  category?: string | null;
  delivery?: string | null;
  pickupAddress?: string | null;
  publicPlace?: string | null;
  sellerCanDeliver?: boolean;
  deliveryRadiusKm?: number | null;
  allergens?: string[] | null;
  allergensConfirmedAt?: string | Date | null;
  seller?: {
    User?: {
      place?: string | null;
      city?: string | null;
    };
  } | null;
};

type Props = {
  product: ProductShape;
  trust: DiscoveryTrustContract;
  sellerName: string;
  categoryLabel: string;
  stats: {
    reviewCount: number;
    averageRating: number;
    orderCount: number;
    favoriteCount: number;
  };
  checkoutAvailable: boolean;
  isBusiness: boolean;
  companyName: string | null;
  sellerBadgeCount: number;
  availableStock: number | null;
  stockUnset?: boolean;
  dishInfo: ProductSaleDishInfo;
  linkedInspiration: ProductInspirationLink | null;
  /** Desktop: hide sections duplicated in sidebar. */
  variant?: 'main' | 'mobile_stack';
  childrenAfterDescription?: ReactNode;
  /** LEGAL-3 — optional precomputed context from RSC payload. */
  consumerCommerce?: ConsumerCommerceContext | null;
};

export default function ProductDetailMainSections({
  product,
  trust,
  sellerName,
  categoryLabel,
  stats,
  checkoutAvailable,
  isBusiness,
  companyName,
  sellerBadgeCount,
  availableStock,
  stockUnset = false,
  dishInfo,
  linkedInspiration,
  variant = 'main',
  childrenAfterDescription,
  consumerCommerce,
}: Props) {
  const { listingKind } = deriveListingKind({
    listingIntent: product.listingIntent,
    marketplaceCategory: product.marketplaceCategory,
    specializations: product.specializations,
    subcategory: product.subcategory,
    category: product.category,
  });

  const detailKind = listingKindToDetailKind(listingKind) ?? 'PRODUCT';
  const sectionPlan = buildDetailUiSectionPlan(detailKind);
  const placeLabel =
    product.publicPlace ||
    product.seller?.User?.city ||
    product.seller?.User?.place ||
    null;

  const show = (id: Parameters<typeof isDetailUiSectionVisible>[1]) =>
    isDetailUiSectionVisible(sectionPlan, id);

  const hideOnDesktopSidebar =
    variant === 'main'
      ? 'lg:hidden'
      : '';

  return (
    <div className="space-y-6" data-detail-main-sections={variant}>
      {show('description') ? (
        <ProductSaleAboutSection
          product={product}
          sellerName={sellerName}
          categoryLabel={categoryLabel}
          stats={stats}
          checkoutAvailable={checkoutAvailable}
          isBusiness={isBusiness}
          companyName={companyName}
          sellerBadgeCount={sellerBadgeCount}
        />
      ) : null}

      {childrenAfterDescription}

      {show('value_exchange') ? (
        <ProductValueExchangeSection
          className={hideOnDesktopSidebar}
          barterOpenness={product.barterOpenness}
          priceModel={product.priceModel}
          acceptedSpecializations={product.acceptedSpecializations}
          specializations={product.specializations}
          marketplaceCategory={product.marketplaceCategory}
          subcategory={product.subcategory}
          listingIntent={product.listingIntent}
          category={product.category}
          listingTitle={product.title}
        />
      ) : null}

      <ProductDetailSettlementSection
        className={hideOnDesktopSidebar}
        orderMethod={product.orderMethod}
        acceptHomeCheffPayment={product.acceptHomeCheffPayment}
        acceptDirectContact={product.acceptDirectContact}
        barterOpenness={product.barterOpenness}
        acceptedSpecializations={product.acceptedSpecializations}
        priceCents={product.priceCents}
        priceModel={product.priceModel}
        listingIntent={product.listingIntent}
        checkoutAvailable={checkoutAvailable}
      />

      {show('accepted_values') ? (
        <ProductDetailAcceptedValuesSection
          acceptedSpecializations={product.acceptedSpecializations}
          marketplaceCategory={product.marketplaceCategory}
          listingIntent={product.listingIntent}
          specializations={product.specializations}
          subcategory={product.subcategory}
          category={product.category}
        />
      ) : null}

      {show('conditions') ? (
        <ProductDetailConditionsSection
          delivery={product.delivery}
          sellerCanDeliver={product.sellerCanDeliver}
          deliveryRadiusKm={product.deliveryRadiusKm}
          pickupAddress={product.pickupAddress}
          placeLabel={placeLabel}
          availableStock={stockUnset ? null : availableStock}
          stockUnset={stockUnset}
        />
      ) : null}

      {show('trust_block') ? (
        <ProductDetailTrustBlock
          className={hideOnDesktopSidebar}
          trust={trust}
          listingKind={listingKind as ListingKind}
        />
      ) : null}

      {show('exchange_suggestions') ? (
        <>
          <div className="lg:hidden">
            <ExchangeSuggestionsMobileModule context="detail" listingId={product.id} />
          </div>
          <div className="hidden lg:block">
            <ExchangeSuggestionsDetailBlock listingId={product.id} />
          </div>
        </>
      ) : null}

      <FoodAllergenListingInfo
        {...(() => {
          const ctx = buildFoodAllergenContext({
            category: product.category,
            marketplaceCategory: product.marketplaceCategory,
            specializations: product.specializations,
            subcategory: product.subcategory,
            allergens: product.allergens,
            allergensConfirmedAt: product.allergensConfirmedAt,
          });
          return {
            applicable: ctx.applicable,
            status: ctx.status,
            allergens: ctx.allergens,
          };
        })()}
      />

      <SellerContributionSection
        types={
          (product as { sellerContributionTypes?: string[] | null })
            .sellerContributionTypes
        }
        note={
          (product as { sellerContributionNote?: string | null })
            .sellerContributionNote
        }
      />

      {(() => {
        const ctx =
          consumerCommerce ??
          consumerContextFromProductPayload(
            product as unknown as Record<string, unknown>,
          );
        return ctx ? (
          <ConsumerCommerceDisclosure context={ctx} variant="listing" />
        ) : null;
      })()}

      <ProductSaleDomainStory
        dishInfo={dishInfo}
        inspirationLink={linkedInspiration}
      />
    </div>
  );
}
