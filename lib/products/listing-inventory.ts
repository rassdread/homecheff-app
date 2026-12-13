/**
 * Canonical HomeCheff inventory: Product.stock is remaining sellable units.
 * Pending StockReservation rows overlay availability until expiry or payment.
 */

const WORKSHOP_TAXONOMY_IDS = new Set([
  'knowledge.workshop',
  'knowledge.cookingclass',
  'knowledge.musicclass',
  'knowledge.course',
  'knowledge.training',
]);

export const STOCK_RESERVATION_TTL_MS = 15 * 60 * 1000;

export type StockPatchResult =
  | { kind: 'omit' }
  | { kind: 'set'; value: number }
  | { kind: 'reject'; code: 'STOCK_NEGATIVE' | 'STOCK_INVALID' };

export type ListingInventoryInput = {
  priceModel?: string | null;
  marketplaceCategory?: string | null;
  /** Product.category fallback for pre-taxonomy listings (CHEFF / GROWN / DESIGNER). */
  productCategory?: string | null;
  fulfillmentOptions?: {
    digital?: boolean | null;
    pickup?: boolean | null;
    delivery?: boolean | null;
    shipping?: boolean | null;
    onSiteClient?: boolean | null;
    onSiteProvider?: boolean | null;
  } | null;
  specializations?: string[] | null;
  listingIntent?: string | null;
};

const NON_INVENTORY_PRICE_MODELS = new Set([
  'ON_REQUEST',
  'VOLUNTARY',
  'HOURLY',
  'DAILY',
]);

const SERVICE_CATEGORIES = new Set([
  'ARTISTIC_SERVICE',
  'PRACTICAL_SERVICE',
]);

function isDigitalOnlyFulfillment(
  fo: ListingInventoryInput['fulfillmentOptions'],
): boolean {
  if (!fo || fo.digital !== true) return false;
  return (
    !fo.pickup &&
    !fo.delivery &&
    !fo.shipping &&
    !fo.onSiteClient &&
    !fo.onSiteProvider
  );
}

function normalizeCategory(value?: string | null): string {
  const raw = String(value ?? '').trim().toUpperCase();
  if (raw === 'GROWN' || raw === 'GARDEN') return 'GROW';
  if (raw === 'CHEFF' || raw === 'CHEF') return 'CREATE';
  if (raw === 'DESIGNER') return 'DESIGN';
  return raw;
}

/** A stored whole number, including 0. Null and non-numbers are not a stock choice. */
export function isSpecifiedStock(
  stock: number | null | undefined,
): stock is number {
  return typeof stock === 'number' && Number.isFinite(stock);
}

/**
 * Product.stock = remaining units after paid decrement.
 * 0 is sold out. A missing number is not 0 — callers must use buyerStockView.
 */
export function remainingStock(stock: number | null | undefined): number {
  if (!isSpecifiedStock(stock)) return 0;
  return Math.max(0, Math.floor(stock));
}

/** Available to buy = remaining stock minus unexpired PENDING reservations. */
export function availableToBuy(
  stock: number | null | undefined,
  reservedQuantity: number | null | undefined,
): number {
  const reserved = typeof reservedQuantity === 'number' && Number.isFinite(reservedQuantity)
    ? Math.max(0, reservedQuantity)
    : 0;
  return Math.max(0, remainingStock(stock) - reserved);
}

export function stockHoldSessionId(holdId: string, productId: string): string {
  return `hold:${holdId}:${productId}`;
}

/**
 * Parse PATCH/POST stock.
 * omitted / null / '' → do not change (omit)
 * 0 → set 0 (sold out)
 * positive integer → set
 * negative / decimal / NaN → reject
 */
export function parseStockPatchInput(value: unknown): StockPatchResult {
  if (value === undefined || value === null) return { kind: 'omit' };
  if (typeof value === 'boolean') return { kind: 'reject', code: 'STOCK_INVALID' };

  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return { kind: 'reject', code: 'STOCK_INVALID' };
    if (value < 0) return { kind: 'reject', code: 'STOCK_NEGATIVE' };
    if (!Number.isInteger(value)) return { kind: 'reject', code: 'STOCK_INVALID' };
    return { kind: 'set', value };
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed === '') return { kind: 'omit' };
    if (/^-/.test(trimmed)) return { kind: 'reject', code: 'STOCK_NEGATIVE' };
    if (!/^\d+$/.test(trimmed)) return { kind: 'reject', code: 'STOCK_INVALID' };
    const n = Number.parseInt(trimmed, 10);
    if (!Number.isFinite(n)) return { kind: 'reject', code: 'STOCK_INVALID' };
    return { kind: 'set', value: n };
  }

  return { kind: 'reject', code: 'STOCK_INVALID' };
}

/**
 * Physical / seat inventory applies to CREATE, GROW, DESIGN and workshops.
 * A price model does not remove that limit: on-request, hourly, daily and
 * voluntary still count units when the listing hands over a physical product.
 * Services, digital-only delivery and request-listings do not use Product.stock.
 * Without a category, on-request, hourly, daily and voluntary stay negotiable.
 * A fixed price with no category still uses stock.
 */
export function listingUsesPhysicalInventory(input: ListingInventoryInput): boolean {
  const intent = String(input.listingIntent ?? '').trim().toUpperCase();
  if (intent === 'REQUEST') return false;

  if (isDigitalOnlyFulfillment(input.fulfillmentOptions)) return false;

  const model = String(input.priceModel ?? '').trim().toUpperCase();

  const category =
    normalizeCategory(input.marketplaceCategory) ||
    normalizeCategory(input.productCategory);
  if (!category) {
    return !NON_INVENTORY_PRICE_MODELS.has(model);
  }

  if (SERVICE_CATEGORIES.has(category)) return false;

  if (category === 'KNOWLEDGE') {
    const specs = Array.isArray(input.specializations) ? input.specializations : [];
    return specs.some((id) => WORKSHOP_TAXONOMY_IDS.has(id));
  }

  return (
    category === 'CREATE' ||
    category === 'GROW' ||
    category === 'DESIGN'
  );
}

export type BuyerStockView =
  | { kind: 'not_applicable' }
  | { kind: 'unset' }
  | { kind: 'quantity'; available: number };

/**
 * How buyers should read stock.
 * not_applicable — services, requests, digital-only, unknown non-unit prices: stock is not a limit.
 * unset — inventory applies but no number was stored: not sold out and not for sale.
 * quantity — explicit units. 0 means sold out.
 */
export function buyerStockView(
  input: ListingInventoryInput & {
    stock?: number | null;
    reservedQuantity?: number | null;
  },
): BuyerStockView {
  if (!listingUsesPhysicalInventory(input)) return { kind: 'not_applicable' };
  if (!isSpecifiedStock(input.stock)) return { kind: 'unset' };
  return {
    kind: 'quantity',
    available: availableToBuy(input.stock, input.reservedQuantity),
  };
}

export function resolveCreateStock(
  parsed: StockPatchResult,
  usesInventory: boolean,
):
  | { ok: true; stock: number }
  | { ok: false; code: 'STOCK_REQUIRED' | 'STOCK_NEGATIVE' | 'STOCK_INVALID' } {
  if (parsed.kind === 'reject') return { ok: false, code: parsed.code };
  if (parsed.kind === 'set') return { ok: true, stock: parsed.value };
  if (usesInventory) return { ok: false, code: 'STOCK_REQUIRED' };
  // No stock field on this listing. 0 is only a placeholder, not a sold-out choice.
  return { ok: true, stock: 0 };
}

export function stockErrorMessage(
  code: 'STOCK_NEGATIVE' | 'STOCK_INVALID' | 'STOCK_REQUIRED',
): string {
  if (code === 'STOCK_NEGATIVE') return 'Voorraad mag niet negatief zijn.';
  if (code === 'STOCK_REQUIRED') {
    return 'Vul de voorraad in. 0 betekent uitverkocht.';
  }
  return 'Voorraad moet een heel getal van 0 of hoger zijn.';
}
