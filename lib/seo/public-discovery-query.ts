import { prisma } from '@/lib/prisma';
import {
  isCertificationFixtureUser,
  publicListingEligibilityWhere,
} from '@/lib/marketplace/public-listing-eligibility';
import { buildProductDetailPath } from '@/lib/seo/productSlug';
import {
  PUBLIC_DISCOVERY_PAGE_SIZE,
  publicDiscoveryPageCount,
  publicInspirationDetailPath,
  publicProfilePath,
  publicSellerPath,
} from '@/lib/seo/public-discovery';

export type DiscoveryLink = {
  href: string;
  title: string;
  lastmod?: string;
};

const publishedDishWhere = {
  status: 'PUBLISHED' as const,
  title: { not: '' },
  user: {
    accountDeletedAt: null,
    showProfileToEveryone: true,
  },
};

export async function listPublicOfferPage(page: number, pageSize = PUBLIC_DISCOVERY_PAGE_SIZE): Promise<{
  items: DiscoveryLink[];
  total: number;
  pageCount: number;
}> {
  const where = publicListingEligibilityWhere();
  const [total, rows] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      select: {
        id: true,
        title: true,
        createdAt: true,
        seller: { select: { User: { select: { place: true } } } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);
  const items: DiscoveryLink[] = [];
  for (const row of rows) {
    if (!row.id || !row.title) continue;
    items.push({
      href: buildProductDetailPath(row.title, row.seller?.User?.place, row.id),
      title: row.title,
      lastmod: row.createdAt.toISOString(),
    });
  }
  return { items, total, pageCount: publicDiscoveryPageCount(total, pageSize) };
}

export async function listPublicInspirationPage(page: number, pageSize = PUBLIC_DISCOVERY_PAGE_SIZE): Promise<{
  items: DiscoveryLink[];
  total: number;
  pageCount: number;
}> {
  const where = publishedDishWhere;
  const [total, rows] = await Promise.all([
    prisma.dish.count({ where }),
    prisma.dish.findMany({
      where,
      select: { id: true, title: true, updatedAt: true },
      orderBy: { updatedAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);
  const items: DiscoveryLink[] = [];
  for (const row of rows) {
    const title = row.title?.trim();
    if (!row.id || !title) continue;
    items.push({
      href: publicInspirationDetailPath(row.id),
      title,
      lastmod: row.updatedAt.toISOString(),
    });
  }
  return { items, total, pageCount: publicDiscoveryPageCount(total, pageSize) };
}

/** Detail URLs for sitemap. No geo filter. Fixtures stay out. */
export async function collectPublicDiscoverySitemapPaths(): Promise<string[]> {
  const [dishes, users, sellers] = await Promise.all([
    prisma.dish.findMany({
      where: publishedDishWhere,
      select: { id: true, title: true },
      orderBy: { updatedAt: 'desc' },
      take: 20_000,
    }),
    prisma.user.findMany({
      where: {
        accountDeletedAt: null,
        showProfileToEveryone: true,
        username: { not: null },
        OR: [
          { Dish: { some: { status: 'PUBLISHED' } } },
          { SellerProfile: { is: { products: { some: publicListingEligibilityWhere() } } } },
        ],
      },
      select: { username: true, email: true, bio: true },
      take: 20_000,
    }),
    prisma.sellerProfile.findMany({
      where: { products: { some: publicListingEligibilityWhere() } },
      select: { id: true },
      take: 20_000,
    }),
  ]);

  const paths: string[] = ['/aanbod', '/inspiratie'];
  for (const dish of dishes) {
    if (!dish.id || !dish.title?.trim()) continue;
    paths.push(publicInspirationDetailPath(dish.id));
  }
  for (const user of users) {
    const username = user.username?.trim();
    if (!username || isCertificationFixtureUser(user)) continue;
    paths.push(publicProfilePath(username));
  }
  for (const seller of sellers) {
    if (!seller.id) continue;
    paths.push(publicSellerPath(seller.id));
  }
  return paths;
}
