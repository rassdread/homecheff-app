import type { Prisma } from '@prisma/client';
import { buyerStockView, stockHoldSessionId, STOCK_RESERVATION_TTL_MS } from '@/lib/products/listing-inventory';
import { parseFulfillmentOptions } from '@/lib/marketplace/listing-taxonomy';
import {
  CheckoutStockConflictError,
  evaluateStockConfirm,
} from '@/lib/products/checkout-reservation-policy';

type Tx = {
  $queryRaw: (query: TemplateStringsArray, ...values: unknown[]) => Promise<unknown>;
  product: {
    findUnique: (args: {
      where: { id: string };
      select: Record<string, boolean>;
    }) => Promise<{
      stock: number;
      priceModel: string | null;
      marketplaceCategory: string | null;
      category?: string | null;
      fulfillmentOptions: unknown;
      specializations?: string[] | null;
      listingIntent?: string | null;
      title?: string | null;
    } | null>;
    updateMany: (args: {
      where: { id: string; stock: { gte: number } };
      data: { stock: { decrement: number } };
    }) => Promise<{ count: number }>;
  };
  stockReservation: {
    aggregate: (args: {
      where: Record<string, unknown>;
      _sum: { quantity: true };
    }) => Promise<{ _sum: { quantity: number | null } }>;
    create: (args: {
      data: {
        productId: string;
        stripeSessionId: string;
        quantity: number;
        expiresAt: Date;
        status: 'PENDING';
        buyerId?: string | null;
        bookingRequestId?: string | null;
        phase?: string | null;
        holdUntil?: Date | null;
        paymentDeadline?: Date | null;
        purchaseKey?: string | null;
      };
    }) => Promise<unknown>;
    findFirst: (args: {
      where: Record<string, unknown>;
      select?: Record<string, boolean>;
    }) => Promise<{
      id: string;
      status: string;
      quantity: number;
      expiresAt?: Date;
      holdUntil?: Date | null;
      paymentDeadline?: Date | null;
      buyerId?: string | null;
    } | null>;
    update: (args: {
      where: { id: string };
      data: Record<string, unknown>;
    }) => Promise<unknown>;
    updateMany: (args: {
      where: Record<string, unknown>;
      data: Record<string, unknown>;
    }) => Promise<{ count: number }>;
  };
};

export type InsufficientStockItem = {
  productId: string;
  requested: number;
  available: number;
  title: string;
  /** unset = no stock number was stored. short = fewer units than requested, including 0. */
  reason?: 'unset' | 'short';
};

export async function pendingReservedQuantity(
  tx: Pick<Tx, 'stockReservation'>,
  productId: string,
): Promise<number> {
  const reserved = await tx.stockReservation.aggregate({
    where: {
      productId,
      status: 'PENDING',
      expiresAt: { gt: new Date() },
    },
    _sum: { quantity: true },
  });
  return reserved._sum.quantity ?? 0;
}

/**
 * Lock product rows, refuse oversell, and create PENDING hold reservations
 * before Stripe session creation.
 */
export async function lockAndReserveCheckoutStock(
  tx: Tx,
  items: Array<{ productId: string; quantity: number }>,
  holdId: string,
  options?: { buyerId?: string | null },
): Promise<{ insufficientStock: InsufficientStockItem[] }> {
    const insufficientStock: InsufficientStockItem[] = [];
    const eligible: Array<{
      productId: string;
      quantity: number;
      title: string;
    }> = [];
    const expiresAt = new Date(Date.now() + STOCK_RESERVATION_TTL_MS);

    for (const item of items) {
      await tx.$queryRaw`SELECT id FROM "Product" WHERE id = ${item.productId} FOR UPDATE`;

      const product = await tx.product.findUnique({
        where: { id: item.productId },
        select: {
          stock: true,
          priceModel: true,
          marketplaceCategory: true,
          category: true,
          fulfillmentOptions: true,
          specializations: true,
          listingIntent: true,
          title: true,
        },
      });

      if (!product) {
        insufficientStock.push({
          productId: item.productId,
          requested: item.quantity,
          available: 0,
          title: 'Onbekend product',
        });
        continue;
      }

      const fulfillmentOptions = product.fulfillmentOptions
        ? parseFulfillmentOptions(product.fulfillmentOptions)
        : null;

      const reservedQty = await pendingReservedQuantity(tx, item.productId);
      const stockView = buyerStockView({
        priceModel: product.priceModel,
        marketplaceCategory: product.marketplaceCategory,
        productCategory: product.category,
        fulfillmentOptions,
        specializations: product.specializations,
        listingIntent: product.listingIntent,
        stock: product.stock,
        reservedQuantity: reservedQty,
      });
      if (stockView.kind === 'not_applicable') {
        continue;
      }
      if (stockView.kind === 'unset') {
        insufficientStock.push({
          productId: item.productId,
          requested: item.quantity,
          available: 0,
          title: product.title || 'Product',
          reason: 'unset',
        });
        continue;
      }
      if (item.quantity > stockView.available) {
        insufficientStock.push({
          productId: item.productId,
          requested: item.quantity,
          available: stockView.available,
          title: product.title || 'Product',
          reason: 'short',
        });
        continue;
      }

      eligible.push({
        productId: item.productId,
        quantity: item.quantity,
        title: product.title || 'Product',
      });
    }

    if (insufficientStock.length > 0) {
      return { insufficientStock };
    }

    for (const item of eligible) {
      await tx.stockReservation.create({
        data: {
          productId: item.productId,
          stripeSessionId: stockHoldSessionId(holdId, item.productId),
          quantity: item.quantity,
          expiresAt,
          status: 'PENDING',
          buyerId: options?.buyerId ?? null,
          phase: 'CHECKOUT',
          holdUntil: expiresAt,
          paymentDeadline: expiresAt,
          purchaseKey: holdId,
        },
      });
    }

    return { insufficientStock };
}

export async function expireHoldReservations(
  tx: Pick<Tx, 'stockReservation'>,
  holdId: string,
  productIds: string[],
): Promise<void> {
  for (const productId of productIds) {
    await tx.stockReservation.updateMany({
      where: {
        stripeSessionId: stockHoldSessionId(holdId, productId),
        status: 'PENDING',
      },
      data: { status: 'EXPIRED' },
    });
  }
}

/** Confirm reservation and decrement Product.stock once. Idempotent on retry. */
export async function confirmReservationAndDecrementStock(
  tx: Prisma.TransactionClient,
  input: {
    productId: string;
    quantity: number;
    stripeSessionId: string;
    holdId?: string | null;
    inventoryRequired: boolean;
    buyerId?: string | null;
    now?: Date;
  },
): Promise<void> {
  if (!input.inventoryRequired) return;

  const now = input.now ?? new Date();
  if (typeof tx.$queryRaw === 'function') {
    await tx.$queryRaw`SELECT id FROM "Product" WHERE id = ${input.productId} FOR UPDATE`;
  }

  const orHold = input.holdId
    ? [
        { stripeSessionId: stockHoldSessionId(input.holdId, input.productId) },
        { purchaseKey: input.holdId },
        { id: input.holdId },
      ]
    : [];

  const reservation = await tx.stockReservation.findFirst({
    where: {
      productId: input.productId,
      OR: [
        { stripeSessionId: input.stripeSessionId },
        { checkoutSessionId: input.stripeSessionId },
        ...orHold,
      ],
    },
    select: {
      id: true,
      status: true,
      quantity: true,
      expiresAt: true,
      holdUntil: true,
      paymentDeadline: true,
      buyerId: true,
      checkoutSessionId: true,
    },
  });

  const others = reservation
    ? await tx.stockReservation.aggregate({
        where: {
          productId: input.productId,
          status: 'PENDING',
          expiresAt: { gt: now },
          id: { not: reservation.id },
        },
        _sum: { quantity: true },
      })
    : { _sum: { quantity: 0 } };

  const product = await tx.product.findUnique({
    where: { id: input.productId },
    select: {
      stock: true,
      priceModel: true,
      marketplaceCategory: true,
      category: true,
      fulfillmentOptions: true,
      specializations: true,
      listingIntent: true,
      title: true,
    },
  });

  const decision = evaluateStockConfirm({
    inventoryRequired: true,
    now,
    reservation: reservation
      ? {
          status: reservation.status,
          quantity: reservation.quantity,
          expiresAt: reservation.expiresAt ?? now,
          holdUntil: reservation.holdUntil,
          paymentDeadline: reservation.paymentDeadline,
          buyerId: reservation.buyerId,
          checkoutSessionId: reservation.checkoutSessionId,
        }
      : null,
    requestedQuantity: input.quantity,
    buyerId: input.buyerId,
    payingSessionId: input.stripeSessionId,
    stock: product?.stock ?? 0,
    otherPendingQuantity: others._sum.quantity ?? 0,
  });

  if (decision.action === 'skip' || decision.action === 'noop') return;
  if (decision.action === 'conflict') {
    throw new CheckoutStockConflictError(decision.code);
  }

  const claimed = await tx.stockReservation.updateMany({
    where: {
      id: reservation!.id,
      status: 'PENDING',
      expiresAt: { gt: now },
    },
    data: { status: 'CONFIRMED', checkoutSessionId: input.stripeSessionId },
  });
  if (claimed.count !== 1) {
    throw new CheckoutStockConflictError('HOLD_EXPIRED');
  }

  const updated = await tx.product.updateMany({
    where: { id: input.productId, stock: { gte: decision.quantity } },
    data: { stock: { decrement: decision.quantity } },
  });

  if (updated.count !== 1) {
    throw new CheckoutStockConflictError('HELD_BY_OTHER');
  }
}
