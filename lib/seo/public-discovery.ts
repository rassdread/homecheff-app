/**
 * Crawlable public discovery paths.
 * Location is not required: inspiration and offers stay listed without geo filters.
 */

export const PUBLIC_DISCOVERY_PAGE_SIZE = 24;
export const PUBLIC_DISCOVERY_MAX_PAGE = 500;

export function publicDiscoveryPage(raw: string | string[] | undefined): number {
  const value = Array.isArray(raw) ? raw[0] : raw;
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1) return 1;
  return Math.min(n, PUBLIC_DISCOVERY_MAX_PAGE);
}

export function publicDiscoveryPageCount(
  total: number,
  pageSize = PUBLIC_DISCOVERY_PAGE_SIZE,
): number {
  if (!Number.isFinite(total) || total <= 0) return 1;
  return Math.min(PUBLIC_DISCOVERY_MAX_PAGE, Math.ceil(total / pageSize));
}

export function publicOfferIndexPath(page = 1): string {
  return page > 1 ? `/aanbod?page=${page}` : '/aanbod';
}

export function publicInspirationIndexPath(page = 1): string {
  return page > 1 ? `/inspiratie?page=${page}` : '/inspiratie';
}

export function publicInspirationDetailPath(id: string): string {
  return `/inspiratie/${id}`;
}

export function publicProfilePath(username: string): string {
  return `/user/${encodeURIComponent(username)}`;
}

export function publicSellerPath(sellerId: string): string {
  return `/seller/${sellerId}`;
}
