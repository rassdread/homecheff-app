/**
 * Proposal negotiation vs direct-purchase stock policy.
 *
 * A negotiated price does not skip the stock limit of a counted physical product.
 * Services, digital-only delivery and listings without a category stay negotiable
 * when Product.stock is not a unit limit. Direct inventory stays enforced.
 */

import { listingUsesPhysicalInventory, type ListingInventoryInput } from '@/lib/products/listing-inventory';

export type ProposalStockPolicyInput = {
  priceModel?: string | null;
  marketplaceCategory?: string | null;
  productCategory?: string | null;
  fulfillmentOptions?: ListingInventoryInput['fulfillmentOptions'];
  specializations?: string[] | null;
  listingIntent?: string | null;
};

/**
 * When true, availableStock=0 does not block creating/accepting a proposal.
 * Seller still accept/counter/reject; listing inactive remains a separate gate.
 */
export function proposalNegotiationIgnoresStockAvailability(
  input: ProposalStockPolicyInput,
): boolean {
  return !listingUsesPhysicalInventory(input);
}

/**
 * Counted physical listings enforce stock at checkout, including on-request prices.
 * Service and digital-only entitlements do not use Product stock as a payment
 * gate and must not decrement stock on capture.
 */
export function requiresInventoryForCheckout(
  input: ProposalStockPolicyInput,
): boolean {
  return listingUsesPhysicalInventory(input);
}

export function validateProposalQuantityAgainstStock(
  availableStock: number | null,
  quantity: number | null | undefined,
  policy?: ProposalStockPolicyInput & { ignoreStockAvailability?: boolean },
): { ok: true } | { ok: false; errorKey: string; available?: number } {
  const qty = quantity ?? 1;
  if (qty < 1) {
    return { ok: false, errorKey: 'proposal.errors.quantityRequired' };
  }

  const ignore =
    policy?.ignoreStockAvailability === true ||
    (policy != null && proposalNegotiationIgnoresStockAvailability(policy));

  if (ignore) return { ok: true };

  if (availableStock == null) {
    if (policy != null && listingUsesPhysicalInventory(policy)) {
      return { ok: false, errorKey: 'proposal.productBinding.stockNotSet' };
    }
    return { ok: true };
  }

  if (availableStock <= 0) {
    return {
      ok: false,
      errorKey: 'proposal.productBinding.outOfStock',
      available: 0,
    };
  }
  if (qty > availableStock) {
    return {
      ok: false,
      errorKey: 'proposal.productBinding.exceedsStock',
      available: availableStock,
    };
  }
  return { ok: true };
}
