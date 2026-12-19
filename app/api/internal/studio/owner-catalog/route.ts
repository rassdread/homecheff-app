import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { studioContextSecretsFromEnv, verifyStudioSourceContextRequest } from '@/lib/studio/px4-source-context-hmac';
import { isPx4OpaqueId, sellerDisplayNameFromUser } from '@/lib/studio/px4-source-context';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const CATALOG_SOURCE_ID = '00000000-0000-4000-8000-000000000055';

type Rights = 'own_material' | 'recorded_promo_permission' | 'public_visible' | 'no_confirmed_reuse' | 'blocked_from_external_ai';

function item(input: {
  id: string;
  kind: 'product' | 'dish' | 'profile';
  title: string;
  description: string;
  media: string[];
  rights: Rights;
  sellerDisplayName: string | null;
}) {
  return {
    id: input.id,
    kind: input.kind,
    title: input.title,
    description: input.description,
    media: input.media.filter((url) => url.startsWith('https://')).slice(0, 8).map((url) => ({ url })),
    rights: input.rights,
    maySendToExternalAi: input.rights === 'own_material' || input.rights === 'recorded_promo_permission',
    sellerDisplayName: input.sellerDisplayName,
  };
}

export async function GET(request: NextRequest) {
  const secrets = studioContextSecretsFromEnv();
  if (secrets.length === 0) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const timestampSec = Number(request.headers.get('x-studio-context-timestamp') ?? '');
  const signature = request.headers.get('x-studio-context-signature') ?? '';
  const centralUserId = (request.headers.get('x-studio-central-user-id') ?? '').trim();
  if (!isPx4OpaqueId(centralUserId)) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const verified = verifyStudioSourceContextRequest({
    secrets,
    timestampSec,
    signature,
    centralUserId,
    sourceType: 'catalog',
    sourceId: CATALOG_SOURCE_ID,
  });
  if (!verified) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const query = (request.nextUrl.searchParams.get('q') ?? '').trim();
  const promo = request.nextUrl.searchParams.get('scope') === 'promo';
  const user = await prisma.user.findUnique({
    where: { id: centralUserId },
    select: { id: true, name: true, username: true, displayFullName: true, role: true, bio: true },
  });
  if (!user) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const titleFilter = query ? { contains: query, mode: 'insensitive' as const } : undefined;
  const ownProducts = await prisma.product.findMany({
    where: {
      seller: { userId: centralUserId },
      integrityStatus: { not: 'REMOVED' },
      ...(titleFilter ? { title: titleFilter } : {}),
    },
    take: 24,
    select: {
      id: true,
      title: true,
      description: true,
      Image: { select: { fileUrl: true }, orderBy: { sortOrder: 'asc' }, take: 8 },
    },
  });
  const ownDishes = await prisma.dish.findMany({
    where: {
      userId: centralUserId,
      ...(titleFilter ? { title: titleFilter } : {}),
    },
    take: 24,
    select: {
      id: true,
      title: true,
      description: true,
      photos: { select: { url: true }, orderBy: { idx: 'asc' }, take: 8 },
    },
  });

  const items = [
    item({
      id: user.id,
      kind: 'profile',
      title: sellerDisplayNameFromUser(user) || 'Mijn bedrijfsprofiel',
      description: user.bio ?? '',
      media: [],
      rights: 'own_material',
      sellerDisplayName: sellerDisplayNameFromUser(user),
    }),
    ...ownProducts.map((product) => item({
      id: product.id,
      kind: 'product',
      title: product.title,
      description: product.description,
      media: product.Image.map((image) => image.fileUrl),
      rights: 'own_material',
      sellerDisplayName: sellerDisplayNameFromUser(user),
    })),
    ...ownDishes.map((dish) => item({
      id: dish.id,
      kind: 'dish',
      title: dish.title || 'Aanbod',
      description: dish.description || '',
      media: dish.photos.map((photo) => photo.url),
      rights: 'own_material',
      sellerDisplayName: sellerDisplayNameFromUser(user),
    })),
  ];

  if (promo && (user.role === 'SUPERADMIN' || user.role === 'ADMIN')) {
    const publicProducts = await prisma.product.findMany({
      where: {
        isActive: true,
        integrityStatus: 'ACTIVE',
        seller: { userId: { not: centralUserId } },
        ...(titleFilter ? { title: titleFilter } : {}),
      },
      take: 20,
      select: {
        id: true,
        title: true,
        description: true,
        Image: { select: { fileUrl: true }, take: 4 },
        seller: { select: { User: { select: { name: true, username: true, displayFullName: true } } } },
      },
    });
    for (const product of publicProducts) {
      items.push(item({
        id: product.id,
        kind: 'product',
        title: product.title,
        description: product.description,
        media: product.Image.map((image) => image.fileUrl),
        rights: 'public_visible',
        sellerDisplayName: sellerDisplayNameFromUser(product.seller.User),
      }));
    }
  }

  return NextResponse.json({ ok: true, items });
}
