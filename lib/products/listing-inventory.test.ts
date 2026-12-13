import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  parseStockPatchInput,
  availableToBuy,
  buyerStockView,
  listingUsesPhysicalInventory,
  remainingStock,
  resolveCreateStock,
} from './listing-inventory';
import { formFieldsForCategory } from '../marketplace/form-config';
import { defaultFulfillmentForCategory, fulfillmentIsDigitalOnly } from '../marketplace/listing-taxonomy';
import {
  requiresInventoryForCheckout,
  proposalNegotiationIgnoresStockAvailability,
  validateProposalQuantityAgainstStock,
} from '../proposals/proposal-stock-policy';

describe('parseStockPatchInput', () => {
  it('omits undefined, null and empty string', () => {
    assert.deepEqual(parseStockPatchInput(undefined), { kind: 'omit' });
    assert.deepEqual(parseStockPatchInput(null), { kind: 'omit' });
    assert.deepEqual(parseStockPatchInput(''), { kind: 'omit' });
    assert.deepEqual(parseStockPatchInput('  '), { kind: 'omit' });
  });

  it('treats 0 as a real stock value', () => {
    assert.deepEqual(parseStockPatchInput(0), { kind: 'set', value: 0 });
    assert.deepEqual(parseStockPatchInput('0'), { kind: 'set', value: 0 });
  });

  it('accepts positive integers', () => {
    assert.deepEqual(parseStockPatchInput(5), { kind: 'set', value: 5 });
    assert.deepEqual(parseStockPatchInput('8'), { kind: 'set', value: 8 });
  });

  it('rejects negatives, decimals and NaN', () => {
    assert.equal(parseStockPatchInput(-1).kind, 'reject');
    assert.equal(parseStockPatchInput('-3').kind, 'reject');
    assert.equal(parseStockPatchInput(1.5).kind, 'reject');
    assert.equal(parseStockPatchInput('8.5').kind, 'reject');
    assert.equal(parseStockPatchInput('abc').kind, 'reject');
    assert.equal(parseStockPatchInput(NaN).kind, 'reject');
  });
});

describe('availableToBuy', () => {
  it('subtracts pending reservations from remaining stock', () => {
    assert.equal(availableToBuy(5, 2), 3);
    assert.equal(availableToBuy(1, 1), 0);
    assert.equal(availableToBuy(0, 0), 0);
    assert.equal(availableToBuy(3, 9), 0);
    assert.equal(remainingStock(0), 0);
  });
});

describe('listingUsesPhysicalInventory', () => {
  it('applies to CREATE GROW DESIGN and workshops', () => {
    assert.equal(
      listingUsesPhysicalInventory({ marketplaceCategory: 'CREATE', priceModel: 'FIXED' }),
      true,
    );
    assert.equal(
      listingUsesPhysicalInventory({ marketplaceCategory: 'GROW', priceModel: 'FIXED' }),
      true,
    );
    assert.equal(
      listingUsesPhysicalInventory({ marketplaceCategory: 'DESIGN', priceModel: 'FIXED' }),
      true,
    );
    assert.equal(
      listingUsesPhysicalInventory({
        marketplaceCategory: 'KNOWLEDGE',
        priceModel: 'FIXED',
        specializations: ['knowledge.workshop'],
      }),
      true,
    );
  });

  it('does not apply to services or digital-only, and price does not waive a physical product', () => {
    assert.equal(
      listingUsesPhysicalInventory({
        marketplaceCategory: 'ARTISTIC_SERVICE',
        priceModel: 'FIXED',
      }),
      false,
    );
    assert.equal(
      listingUsesPhysicalInventory({
        marketplaceCategory: 'ARTISTIC_SERVICE',
        priceModel: 'ON_REQUEST',
        fulfillmentOptions: { onSiteClient: true },
      }),
      false,
    );
    assert.equal(
      listingUsesPhysicalInventory({
        marketplaceCategory: 'CREATE',
        priceModel: 'ON_REQUEST',
        fulfillmentOptions: { pickup: true },
      }),
      true,
    );
    assert.equal(
      listingUsesPhysicalInventory({
        marketplaceCategory: 'CREATE',
        priceModel: 'HOURLY',
        fulfillmentOptions: { pickup: true },
      }),
      true,
    );
    assert.equal(
      listingUsesPhysicalInventory({
        marketplaceCategory: 'CREATE',
        priceModel: 'FROM_PRICE',
        fulfillmentOptions: { pickup: true },
      }),
      true,
    );
    assert.equal(
      listingUsesPhysicalInventory({
        marketplaceCategory: 'DESIGN',
        priceModel: 'FIXED',
        fulfillmentOptions: { digital: true },
      }),
      false,
    );
    assert.equal(
      listingUsesPhysicalInventory({
        marketplaceCategory: 'CREATE',
        priceModel: 'FIXED',
        fulfillmentOptions: { digital: true, pickup: true, delivery: true },
      }),
      true,
      'stray digital flag with pickup still uses inventory',
    );
    assert.equal(
      listingUsesPhysicalInventory({
        marketplaceCategory: 'CREATE',
        listingIntent: 'REQUEST',
      }),
      false,
    );
  });
});

describe('formFieldsForCategory stock visibility', () => {
  it('shows stock for CREATE even without physical taxonomy whitelist', () => {
    const cfg = formFieldsForCategory('CREATE', [], null, { priceModel: 'FIXED' });
    assert.equal(cfg.showStock, true);
  });

  it('shows stock for DESIGN physical goods', () => {
    const cfg = formFieldsForCategory('DESIGN', ['design.jewelry'], null, {
      priceModel: 'FIXED',
    });
    assert.equal(cfg.showStock, true);
  });

  it('shows stock for pre-fix DESIGN listings tagged with media specs', () => {
    const cfg = formFieldsForCategory(
      'DESIGN',
      ['design.video', 'design.photo'],
      'design.video',
      {
        priceModel: 'FIXED',
        listingIntent: 'OFFER',
        digital: false,
        productCategory: 'DESIGNER',
      },
    );
    assert.equal(cfg.showStock, true);
    assert.equal(
      listingUsesPhysicalInventory({
        marketplaceCategory: 'DESIGN',
        productCategory: 'DESIGNER',
        priceModel: 'FIXED',
        listingIntent: 'OFFER',
        specializations: ['design.video', 'design.photo'],
        fulfillmentOptions: {
          pickup: true,
          shipping: true,
          digital: false,
        },
      }),
      true,
    );
  });

  it('prepopulates zero as sold out, not omit', () => {
    assert.deepEqual(parseStockPatchInput(0), { kind: 'set', value: 0 });
    assert.deepEqual(parseStockPatchInput('0'), { kind: 'set', value: 0 });
  });

  it('hides stock for services', () => {
    const cfg = formFieldsForCategory('ARTISTIC_SERVICE', [], null, {
      priceModel: 'FIXED',
    });
    assert.equal(cfg.showStock, false);
  });

  it('shows stock for a new DESIGN craft listing with the physical default', () => {
    const fulfillment = defaultFulfillmentForCategory('DESIGN');
    assert.equal(fulfillmentIsDigitalOnly(fulfillment), false);
    const cfg = formFieldsForCategory('DESIGN', ['create.jewelry'], null, {
      priceModel: 'FIXED',
      listingIntent: 'OFFER',
      digital: fulfillmentIsDigitalOnly(fulfillment),
    });
    assert.equal(cfg.showStock, true);
  });

  it('still hides stock when the seller chooses digital-only delivery', () => {
    const cfg = formFieldsForCategory('DESIGN', ['create.art'], null, {
      priceModel: 'FIXED',
      digital: true,
    });
    assert.equal(cfg.showStock, false);
  });
});

describe('missing stock is neither sold out nor unlimited', () => {
  it('treats an explicit 0 as sold out', () => {
    const view = buyerStockView({
      marketplaceCategory: 'CREATE',
      priceModel: 'FIXED',
      stock: 0,
      reservedQuantity: 0,
    });
    assert.deepEqual(view, { kind: 'quantity', available: 0 });
    assert.equal(remainingStock(0), 0);
  });

  it('does not turn a missing number into sold out or a purchase limit', () => {
    const view = buyerStockView({
      marketplaceCategory: 'CREATE',
      priceModel: 'FIXED',
      stock: null,
    });
    assert.deepEqual(view, { kind: 'unset' });
    assert.equal(
      buyerStockView({
        marketplaceCategory: 'ARTISTIC_SERVICE',
        priceModel: 'FIXED',
        stock: null,
      }).kind,
      'not_applicable',
    );
  });

  it('rejects omitted stock on create when inventory applies', () => {
    assert.deepEqual(resolveCreateStock({ kind: 'omit' }, true), {
      ok: false,
      code: 'STOCK_REQUIRED',
    });
    assert.deepEqual(resolveCreateStock({ kind: 'set', value: 0 }, true), {
      ok: true,
      stock: 0,
    });
    assert.deepEqual(resolveCreateStock({ kind: 'omit' }, false), {
      ok: true,
      stock: 0,
    });
  });
});

describe('checkout inventory policy', () => {
  it('requires inventory for DESIGN FIXED physical goods', () => {
    assert.equal(
      requiresInventoryForCheckout({
        priceModel: 'FIXED',
        marketplaceCategory: 'DESIGN',
      }),
      true,
    );
    assert.equal(
      proposalNegotiationIgnoresStockAvailability({
        priceModel: 'FIXED',
        marketplaceCategory: 'DESIGN',
      }),
      false,
    );
  });

  it('does not treat missing stock as unlimited on a physical listing', () => {
    const result = validateProposalQuantityAgainstStock(null, 1, {
      priceModel: 'FIXED',
      marketplaceCategory: 'CREATE',
    });
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.errorKey, 'proposal.productBinding.stockNotSet');
    }
    assert.equal(
      validateProposalQuantityAgainstStock(0, 1, {
        priceModel: 'FIXED',
        marketplaceCategory: 'CREATE',
      }).ok,
      false,
    );
  });

  it('still counts a physical on-request product', () => {
    assert.equal(
      requiresInventoryForCheckout({
        priceModel: 'ON_REQUEST',
        marketplaceCategory: 'CREATE',
        fulfillmentOptions: { pickup: true },
      }),
      true,
    );
    assert.equal(
      proposalNegotiationIgnoresStockAvailability({
        priceModel: 'ON_REQUEST',
        marketplaceCategory: 'DESIGN',
        fulfillmentOptions: { shipping: true },
      }),
      false,
    );
    const over = validateProposalQuantityAgainstStock(2, 5, {
      priceModel: 'ON_REQUEST',
      marketplaceCategory: 'CREATE',
      fulfillmentOptions: { pickup: true },
    });
    assert.equal(over.ok, false);
    if (!over.ok) assert.equal(over.errorKey, 'proposal.productBinding.exceedsStock');
  });

  it('still ignores Design Studio ON_REQUEST digital', () => {
    assert.equal(
      requiresInventoryForCheckout({
        priceModel: 'ON_REQUEST',
        marketplaceCategory: 'DESIGN',
        fulfillmentOptions: { digital: true },
      }),
      false,
    );
  });
});
