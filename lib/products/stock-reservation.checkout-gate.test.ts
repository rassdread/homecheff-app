import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { lockAndReserveCheckoutStock } from './stock-reservation';
import { validateProposalQuantityAgainstStock } from '../proposals/proposal-stock-policy';

type ProductRow = {
  stock: number | null;
  priceModel: string | null;
  marketplaceCategory: string | null;
  category: string | null;
  fulfillmentOptions: unknown;
  specializations: string[];
  listingIntent: string | null;
  title: string;
};

function fakeTx(product: ProductRow) {
  const created: Array<{ quantity: number }> = [];
  const tx = {
    $queryRaw: async () => [],
    product: {
      findUnique: async () => product,
      updateMany: async () => ({ count: 1 }),
    },
    stockReservation: {
      aggregate: async () => ({ _sum: { quantity: 0 } }),
      create: async (args: { data: { quantity: number } }) => {
        created.push({ quantity: args.data.quantity });
        return {};
      },
      findFirst: async () => null,
      update: async () => ({}),
      updateMany: async () => ({ count: 0 }),
    },
  };
  return { tx, created };
}

describe('checkout stock gate', () => {
  it('blocks an inventory listing when stock was never set', async () => {
    const { tx, created } = fakeTx({
      stock: null,
      priceModel: 'FIXED',
      marketplaceCategory: 'DESIGN',
      category: 'DESIGNER',
      fulfillmentOptions: { pickup: true, digital: false },
      specializations: ['create.jewelry'],
      listingIntent: 'OFFER',
      title: 'Test sieraad',
    });
    const result = await lockAndReserveCheckoutStock(tx as never, [
      { productId: 'p1', quantity: 1 },
    ], 'hold-unset');
    assert.equal(result.insufficientStock.length, 1);
    assert.equal(result.insufficientStock[0].reason, 'unset');
    assert.equal(created.length, 0);
  });

  it('keeps explicit 0 sold out', async () => {
    const { tx, created } = fakeTx({
      stock: 0,
      priceModel: 'FROM_PRICE',
      marketplaceCategory: 'CREATE',
      category: 'CHEFF',
      fulfillmentOptions: { pickup: true },
      specializations: ['create.meal'],
      listingIntent: 'OFFER',
      title: 'Test maaltijd',
    });
    const result = await lockAndReserveCheckoutStock(tx as never, [
      { productId: 'p2', quantity: 1 },
    ], 'hold-zero');
    assert.equal(result.insufficientStock.length, 1);
    assert.equal(result.insufficientStock[0].reason, 'short');
    assert.equal(result.insufficientStock[0].available, 0);
    assert.equal(created.length, 0);
    const proposal = validateProposalQuantityAgainstStock(0, 1, {
      priceModel: 'FROM_PRICE',
      marketplaceCategory: 'CREATE',
      fulfillmentOptions: { pickup: true },
    });
    assert.equal(proposal.ok, false);
    if (!proposal.ok) assert.equal(proposal.errorKey, 'proposal.productBinding.outOfStock');
  });

  it('blocks a physical on-request product above available stock', async () => {
    const soldOut = fakeTx({
      stock: 0,
      priceModel: 'ON_REQUEST',
      marketplaceCategory: 'CREATE',
      category: 'CHEFF',
      fulfillmentOptions: { pickup: true },
      specializations: ['create.meal'],
      listingIntent: 'OFFER',
      title: 'Prijs op aanvraag',
    });
    const zero = await lockAndReserveCheckoutStock(soldOut.tx as never, [
      { productId: 'p3', quantity: 1 },
    ], 'hold-on-request-zero');
    assert.equal(zero.insufficientStock.length, 1);
    assert.equal(zero.insufficientStock[0].reason, 'short');
    assert.equal(zero.insufficientStock[0].available, 0);
    assert.equal(soldOut.created.length, 0);
    assert.equal(
      validateProposalQuantityAgainstStock(0, 1, {
        priceModel: 'ON_REQUEST',
        marketplaceCategory: 'CREATE',
        fulfillmentOptions: { pickup: true },
      }).ok,
      false,
    );

    const { tx, created } = fakeTx({
      stock: 2,
      priceModel: 'ON_REQUEST',
      marketplaceCategory: 'DESIGN',
      category: 'DESIGNER',
      fulfillmentOptions: { shipping: true },
      specializations: ['create.jewelry'],
      listingIntent: 'OFFER',
      title: 'Sieraad op aanvraag',
    });
    const over = await lockAndReserveCheckoutStock(tx as never, [
      { productId: 'p3b', quantity: 5 },
    ], 'hold-on-request-over');
    assert.equal(over.insufficientStock.length, 1);
    assert.equal(over.insufficientStock[0].reason, 'short');
    assert.equal(over.insufficientStock[0].available, 2);
    assert.equal(created.length, 0);
    const within = await lockAndReserveCheckoutStock(tx as never, [
      { productId: 'p3b', quantity: 2 },
    ], 'hold-on-request-ok');
    assert.equal(within.insufficientStock.length, 0);
    assert.deepEqual(created, [{ quantity: 2 }]);
  });

  it('does not block labor or digital work without a stock limit', async () => {
    const { tx, created } = fakeTx({
      stock: 0,
      priceModel: 'ON_REQUEST',
      marketplaceCategory: 'DESIGN',
      category: 'DESIGNER',
      fulfillmentOptions: { digital: true },
      specializations: ['design.photo'],
      listingIntent: 'OFFER',
      title: 'Digitale bewerking',
    });
    const result = await lockAndReserveCheckoutStock(tx as never, [
      { productId: 'p3c', quantity: 1 },
    ], 'hold-digital');
    assert.equal(result.insufficientStock.length, 0);
    assert.equal(created.length, 0);
    assert.equal(
      validateProposalQuantityAgainstStock(0, 1, {
        priceModel: 'ON_REQUEST',
        marketplaceCategory: 'ARTISTIC_SERVICE',
        fulfillmentOptions: { onSiteProvider: true },
      }).ok,
      true,
    );
  });

  it('reserves a positive stock count', async () => {
    const { tx, created } = fakeTx({
      stock: 4,
      priceModel: 'FIXED',
      marketplaceCategory: 'GROW',
      category: 'GROWN',
      fulfillmentOptions: { pickup: true },
      specializations: ['grow.tomato'],
      listingIntent: 'OFFER',
      title: 'Tomaten',
    });
    const result = await lockAndReserveCheckoutStock(tx as never, [
      { productId: 'p4', quantity: 2 },
    ], 'hold-ok');
    assert.equal(result.insufficientStock.length, 0);
    assert.deepEqual(created, [{ quantity: 2 }]);
  });
});
