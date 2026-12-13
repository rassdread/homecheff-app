
import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';

export const dynamic = 'force-dynamic';

import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { assertAccountRequirementsOr403 } from '@/lib/account-requirements-server';
import { normalizeDeliveryModeInput } from '@/lib/productDeliveryMode';
import {
  parseProductOrderMethod,
  resolveProductPublishState,
} from '@/lib/product/order-method';
import { awardProductLifecycleHcp } from '@/lib/gamification/product-hcp';
import {
  saleProductRequiresLocation,
  validateProductLocationForPublish,
} from '@/lib/geo/product-location-requirements';
import {
  ambiguousLocationResponse,
  ensureCoordsFromPlaceQuery,
} from '@/lib/geo/ensure-place-coords';
import { syncSellerProfileCoordsIfEmpty } from '@/lib/seller/sync-seller-profile-coords';
import {
  parseMarketplaceV2FromBody,
  validateMarketplacePrice,
} from '@/lib/marketplace/parse-v2-payload';
import { MARKETPLACE_ERROR_KEYS } from '@/lib/marketplace/i18n-keys';
import {
  listingUsesPhysicalInventory,
  parseStockPatchInput,
  resolveCreateStock,
  stockErrorMessage,
} from '@/lib/products/listing-inventory';
import { fulfillmentIsDigitalOnly } from '@/lib/marketplace/listing-taxonomy';
import { validateParcel } from '@/lib/shipping/parcel';
import { INTERNATIONAL_SHIPPING_COMMERCIALLY_ENABLED } from '@/lib/shipping/carrier-flags';
import { isCarrierShippingSelected } from '@/lib/shipping/package-presets';
import {
  revalidatePublicFeedCache,
  shouldRevalidateAfterProductMutation,
} from '@/lib/feed/revalidate-public-feed';
import { assertOrApplyCommerceDeclarationForPaidOffer } from '@/lib/legal/assert-commerce-declaration-for-paid-offer';
import { productRequiresAllergenConfirmation } from '@/lib/legal/food-allergen-applicability';
import { offerCarriesStructuredGuide } from '@/lib/inspiratie/guide-requirements';
import { buildAllergenConfirmationUpdate } from '@/lib/legal/food-allergen-context';
import {
  contributionRequiredForPublish,
  parseContributionPayloadFromBody,
} from '@/lib/trust/seller-contribution';
import { maybeActivateSellerFromPublishedListing } from '@/lib/acquisition/marketplace-acquisition';
import { productToListingQualityInput } from '@/lib/acquisition/product-quality-input';
import { scoreListingQuality } from '@/lib/acquisition/listing-quality';
import { qualifyFirstValidListingReward } from '@/lib/hc/qualify-first-listing';
import { recordListingPublished } from '@/lib/analytics/record-acquisition-event.server';
import { marketplaceAgeResponse, subjectFromUser } from '@/lib/age/listing-age-guard';
import {
  sellerRoleForCommercialOffer,
  unionSellerRoles,
} from '@/lib/seller/seller-role-consistency';

const CATEGORY_MAP: Record<string, any> = {
  CHEFF: 'CHEFF',
  GARDEN: 'GROWN', // Note: GARDEN maps to GROWN in schema
  DESIGNER: 'DESIGNER',
};

export async function POST(req: Request) {
  try {
    const session = await auth();
    const sessionUserId = (session?.user as { id?: string })?.id;
    const sessionEmail = session?.user?.email;
    if (!session?.user || (!sessionUserId && !sessionEmail)) {
      return NextResponse.json({ error: 'Niet ingelogd' }, { status: 401 });
    }

    let body: Record<string, unknown>;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        {
          error:
            'Kon de gegevens niet verwerken. Probeer kleinere foto’s (upload i.p.v. zeer grote plakken) of minder tegelijk.',
        },
        { status: 400 }
      );
    }

    let user =
      sessionUserId &&
      (await prisma.user.findUnique({
        where: { id: sessionUserId },
        include: { SellerProfile: true, Account: { select: { provider: true } } },
      }));
    if (!user && sessionEmail) {
      user = await prisma.user.findUnique({
        where: { email: sessionEmail },
        include: { SellerProfile: true, Account: { select: { provider: true } } },
      });
    }
    if (!user) {
      return NextResponse.json({ error: 'Gebruiker niet gevonden' }, { status: 404 });
    }
    const accBlock = assertAccountRequirementsOr403(user, 'postItem');
    if (accBlock) return accBlock;

    console.log('[Products Create API] Received request body:', {
      hasTitle: !!body.title,
      hasDescription: !!body.description,
      priceCents: body.priceCents,
      category: body.category,
      isPublic: body.isPublic,
      isActive: body.isActive, // Check if isActive is passed instead of isPublic
      imagesCount: body.images?.length || 0
    });
    
    const {
      title,
      description,
      priceCents,
      category,
      deliveryMode = 'PICKUP',
      images = [],
      video,
      isPublic, // Don't default to true - use explicit value or isActive
      isActive, // Support both isPublic and isActive for backwards compatibility
      displayNameType = 'fullname',
      subcategory,
      availabilityDate,
      isFutureProduct = false,
      pickupAddress,
      pickupLat,
      pickupLng,
      sellerCanDeliver = false,
      deliveryRadiusKm,
      stock,
      maxStock,
      tags = [],
      growthPhotos = [],
      stepPhotos = [],
      ingredients = [],
      instructions = [],
      prepTime,
      servings,
      difficulty,
      mealType,
      plantType,
      sunlight,
      waterNeeds,
      harvestDate,
      location,
      growthDuration,
      plantDate,
      soilType,
      plantDistance,
      notes,
      materials = [],
      dimensions,
      weightKg,
      lengthCm,
      widthCm,
      heightCm,
      weightGrams,
      parcelPreset,
      shippingDomestic,
      shippingInternational,
      orderMethod: orderMethodRaw,
      listingIntent: listingIntentRaw,
      marketplaceCategory: marketplaceCategoryRaw,
      priceModel: priceModelRaw,
      acceptHomeCheffPayment: acceptHomeCheffPaymentRaw,
      acceptDirectContact: acceptDirectContactRaw,
      fulfillmentOptions: fulfillmentOptionsRaw,
      barterOpenness: barterOpennessRaw,
      placeName: placeNameRaw,
      useProfileLocation: useProfileLocationRaw,
    } = body || {};

    const stockParsed = parseStockPatchInput(stock);
    if (stockParsed.kind === 'reject') {
      return NextResponse.json(
        {
          error: stockErrorMessage(stockParsed.code),
          errorKey: MARKETPLACE_ERROR_KEYS.invalidStock,
        },
        { status: 400 },
      );
    }
    
    const v2Preview = parseMarketplaceV2FromBody(body as Record<string, unknown>, Number(priceCents) || 0);
    let orderMethod = parseProductOrderMethod(
      orderMethodRaw ?? v2Preview.orderMethod,
    );
    if (acceptHomeCheffPaymentRaw === false && acceptDirectContactRaw === true) {
      orderMethod = 'CONTACT';
    }
    const isContactOrder =
      orderMethod === 'CONTACT' || v2Preview.priceModel === 'ON_REQUEST';
    
    // Use isActive if provided, otherwise use isPublic, otherwise default to true
    const finalIsPublic = isActive !== undefined ? isActive : (isPublic !== undefined ? isPublic : true);
    console.log('[Products Create API] Final isPublic value:', finalIsPublic, '(from isActive:', isActive, ', isPublic:', isPublic, ')');

    const titleStr = typeof title === 'string' ? title.trim() : '';
    const descStr = typeof description === 'string' ? description.trim() : '';
    const priceCentsNum = Number(priceCents);
    const imageList = Array.isArray(images) ? images : [];
    const validImageUrls = imageList.filter(
      (u): u is string => typeof u === 'string' && u.trim().length > 0
    );

    const priceValid =
      Number.isFinite(priceCentsNum) &&
      priceCentsNum >= 0 &&
      (isContactOrder ||
        v2Preview.priceModel === 'ON_REQUEST' ||
        v2Preview.priceModel === 'VOLUNTARY' ||
        priceCentsNum > 0);

    const priceCheck = validateMarketplacePrice(
      v2Preview.priceModel,
      priceCentsNum,
      v2Preview.acceptHomeCheffPayment,
      v2Preview.acceptDirectContact,
    );

    if (!titleStr || !descStr || !priceValid || validImageUrls.length === 0 || !priceCheck.ok) {
      let errorKey: string = MARKETPLACE_ERROR_KEYS.invalidFields;
      let detailsKey: string | undefined;

      if (!priceCheck.ok) {
        errorKey = priceCheck.errorKey;
      } else if (validImageUrls.length === 0) {
        detailsKey = MARKETPLACE_ERROR_KEYS.validPhotoUrlRequired;
      } else if (!priceValid) {
        detailsKey = isContactOrder
          ? MARKETPLACE_ERROR_KEYS.priceInvalidContact
          : MARKETPLACE_ERROR_KEYS.priceMissingOrInvalid;
      }

      return NextResponse.json(
        { errorKey, detailsKey },
        { status: 400 },
      );
    }

    const listingCategory =
      (typeof marketplaceCategoryRaw === 'string' && marketplaceCategoryRaw) ||
      (typeof category === 'string' ? category : null);
    const ageBlock = await marketplaceAgeResponse({
      prisma,
      userId: user.id,
      subject: subjectFromUser(user),
      activity: 'LIST_PRODUCT',
      category: listingCategory,
    });
    if (ageBlock) return ageBlock;

    let sellerProfileId = user.SellerProfile?.id;
    
    if (!sellerProfileId) {
      console.log('[Products Create API] No SellerProfile found, creating one automatically');
      try {
        const newSellerProfile = await prisma.sellerProfile.create({
          data: {
            id: randomUUID(),
            userId: user.id,
            displayName: user.name || user.username || 'Mijn Bedrijf',
            bio: 'Verkoop via HomeCheff',
            deliveryMode: 'FIXED',
            deliveryRadius: 5
          }
        });
        
        sellerProfileId = newSellerProfile.id;
        console.log('[Products Create API] Created SellerProfile:', newSellerProfile.id);
      } catch (profileError: any) {
        console.error('[Products Create API] Failed to create SellerProfile:', profileError);
        // If it's a unique constraint error, try to fetch existing one
        if (profileError?.code === 'P2002') {
          const existingProfile = await prisma.sellerProfile.findUnique({
            where: { userId: user.id }
          });
          if (existingProfile) {
            sellerProfileId = existingProfile.id;
            console.log('[Products Create API] Found existing SellerProfile:', sellerProfileId);
          }
        }
        // If still no profile, this is a critical error
        if (!sellerProfileId) {
          return NextResponse.json({ 
            error: 'Kon geen verkopersprofiel aanmaken. Probeer het opnieuw.' 
          }, { status: 500 });
        }
      }
    }
    
    console.log('[Products Create API] Using sellerProfileId:', sellerProfileId);

    const commerceBlock = await assertOrApplyCommerceDeclarationForPaidOffer({
      sellerProfileId,
      gate: {
        priceCents: priceCentsNum,
        priceModel: v2Preview.priceModel,
        barterOpenness: v2Preview.barterOpenness,
        acceptHomeCheffPayment:
          acceptHomeCheffPaymentRaw !== false &&
          acceptHomeCheffPaymentRaw !== 'false',
      },
      bodyDeclaration: body.commerceDeclaration,
    });
    if (commerceBlock) return commerceBlock;

    const allergenApplicable = productRequiresAllergenConfirmation({
      category: CATEGORY_MAP[category as string] || category,
      marketplaceCategory: v2Preview.marketplaceCategory,
      specializations: v2Preview.specializations,
      subcategory: v2Preview.subcategory,
    });
    // Store confirmation when provided; do not force confirm to publish (UNKNOWN remains valid for browse).
    // Transaction paths enforce confirmation separately.
    const allergenUpdate = allergenApplicable
      ? buildAllergenConfirmationUpdate({
          allergens: body.allergens,
          confirmed: body.allergensConfirmed === true,
        })
      : { allergens: [] as string[], allergensConfirmedAt: null };

    const contribution = parseContributionPayloadFromBody(body);
    if (
      contributionRequiredForPublish({
        listingIntent: v2Preview.listingIntent,
        isEdit: false,
      }) &&
      contribution.sellerContributionTypes.length === 0
    ) {
      return NextResponse.json(
        {
          error:
            'Geef aan wat jij zelf aan dit aanbod hebt gedaan (minimaal één bijdrage).',
          errorKey: 'trust.contribution.required',
        },
        { status: 400 },
      );
    }

    const publishState = resolveProductPublishState({
      requestedActive: finalIsPublic,
      orderMethod,
      priceCents: priceCentsNum,
      sellerUser: user,
    });

    const pickupLatNum =
      pickupLat !== undefined && pickupLat !== null ? Number(pickupLat) : null;
    const pickupLngNum =
      pickupLng !== undefined && pickupLng !== null ? Number(pickupLng) : null;
    const pickupAddressStr =
      typeof pickupAddress === 'string' ? pickupAddress.trim() : '';

    const v2Resolved = parseMarketplaceV2FromBody(
      body as Record<string, unknown>,
      priceCentsNum,
    );
    const createStock = resolveCreateStock(
      stockParsed,
      listingUsesPhysicalInventory({
        priceModel: v2Resolved.priceModel,
        marketplaceCategory: v2Resolved.marketplaceCategory,
        productCategory: typeof category === 'string' ? category : null,
        fulfillmentOptions: v2Resolved.fulfillmentOptions,
        specializations: v2Resolved.specializations,
        listingIntent: v2Resolved.listingIntent,
      }),
    );
    if (!createStock.ok) {
      return NextResponse.json(
        {
          error: stockErrorMessage(createStock.code),
          errorKey:
            createStock.code === 'STOCK_REQUIRED'
              ? MARKETPLACE_ERROR_KEYS.stockRequired
              : MARKETPLACE_ERROR_KEYS.invalidStock,
        },
        { status: 400 },
      );
    }
    const stockValue = createStock.stock;
    const digitalOnly = fulfillmentIsDigitalOnly(v2Resolved.fulfillmentOptions);
    const placeNameStr =
      typeof placeNameRaw === 'string' ? placeNameRaw.trim() : v2Resolved.placeName;
    const useProfileLocation =
      useProfileLocationRaw !== false && useProfileLocationRaw !== 'false';

    // Write-time place → coords (never feed-time). Prefer precise client coords when present.
    const countryForGeo =
      (typeof user.country === 'string' && user.country.trim()) || 'NL';
    const placeQueryForResolve =
      pickupAddressStr ||
      placeNameStr ||
      (useProfileLocation ? user.place || user.city || null : null);

    let resolvedPickupLat = pickupLatNum;
    let resolvedPickupLng = pickupLngNum;
    const needsWriteTimeGeocode =
      publishState.isActive &&
      !digitalOnly &&
      saleProductRequiresLocation(orderMethod, priceCentsNum, v2Resolved.priceModel) &&
      (resolvedPickupLat == null ||
        resolvedPickupLng == null ||
        !Number.isFinite(resolvedPickupLat) ||
        !Number.isFinite(resolvedPickupLng));

    if (needsWriteTimeGeocode && placeQueryForResolve) {
      const ensured = await ensureCoordsFromPlaceQuery({
        placeQuery: placeQueryForResolve,
        countryCode: countryForGeo,
        lat: resolvedPickupLat,
        lng: resolvedPickupLng,
      });
      if (ensured.resolution?.status === 'ambiguous') {
        return NextResponse.json(
          ambiguousLocationResponse(ensured.resolution.candidates),
          { status: 400 },
        );
      }
      resolvedPickupLat = ensured.lat;
      resolvedPickupLng = ensured.lng;
    }

    if (
      publishState.isActive &&
      !digitalOnly &&
      saleProductRequiresLocation(orderMethod, priceCentsNum, v2Resolved.priceModel)
    ) {
      // Profile mode may resolve SellerProfile/User coords.
      // Custom place mode requires explicit pickupLat/Lng (no silent seller fallback).
      const locCheck = validateProductLocationForPublish(
        useProfileLocation
          ? {
              pickupAddress: pickupAddressStr || placeNameStr || null,
              pickupLat: resolvedPickupLat,
              pickupLng: resolvedPickupLng,
              seller: user.SellerProfile
                ? {
                    lat: user.SellerProfile.lat,
                    lng: user.SellerProfile.lng,
                    User: {
                      place: placeNameStr || user.place,
                      city: placeNameStr || user.city,
                      lat: user.lat,
                      lng: user.lng,
                    },
                  }
                : {
                    User: {
                      place: placeNameStr || user.place,
                      city: placeNameStr || user.city,
                      lat: user.lat,
                      lng: user.lng,
                    },
                  },
            }
          : {
              pickupAddress: pickupAddressStr || placeNameStr || null,
              pickupLat: resolvedPickupLat,
              pickupLng: resolvedPickupLng,
              seller: {
                User: {
                  place: placeNameStr || null,
                  city: placeNameStr || null,
                },
              },
            }
      );
      if (!locCheck.ok) {
        return NextResponse.json(
          { error: locCheck.message, code: locCheck.errorCode },
          { status: 400 }
        );
      }
    }

    const cat = v2Resolved.productCategory;
    const delivery = normalizeDeliveryModeInput(
      typeof deliveryMode === 'string' ? deliveryMode : v2Resolved.deliveryMode
    );

    const fulfillmentForStore = {
      ...v2Resolved.fulfillmentOptions,
    } as Record<string, boolean>;

    let parcelFields: {
      weightKg: number | null;
      weightGrams: number | null;
      lengthCm: number | null;
      widthCm: number | null;
      heightCm: number | null;
      parcelPreset: string | null;
    } = {
      weightKg: null,
      weightGrams: null,
      lengthCm: null,
      widthCm: null,
      heightCm: null,
      parcelPreset: null,
    };

    const shippingSelected = isCarrierShippingSelected({
      fulfillmentShipping: fulfillmentForStore.shipping === true,
      deliveryMode:
        typeof deliveryMode === 'string' ? deliveryMode : String(delivery),
    });

    if (shippingSelected) {
      fulfillmentForStore.shipping = true;
      const parcel = validateParcel({
        weightGrams,
        weightKg,
        lengthCm,
        widthCm,
        heightCm,
        parcelPreset,
      });
      if (!parcel.ok) {
        return NextResponse.json(
          { error: parcel.error, code: parcel.code },
          { status: 400 },
        );
      }
      parcelFields = {
        weightGrams: parcel.parcel.weightGrams,
        weightKg: parcel.parcel.weightGrams / 1000,
        lengthCm: parcel.parcel.lengthCm,
        widthCm: parcel.parcel.widthCm,
        heightCm: parcel.parcel.heightCm,
        parcelPreset:
          typeof parcelPreset === 'string' && parcelPreset.trim()
            ? parcelPreset.trim()
            : 'CUSTOM',
      };
      fulfillmentForStore.shippingDomestic = shippingDomestic !== false;
      fulfillmentForStore.shippingInternational =
        shippingInternational === true && INTERNATIONAL_SHIPPING_COMMERCIALLY_ENABLED;
      if (!fulfillmentForStore.shippingDomestic) {
        return NextResponse.json(
          {
            error: 'Binnenlandse verzending moet ingeschakeld zijn (internationaal volgt later).',
            code: 'DOMESTIC_SHIPPING_REQUIRED',
          },
          { status: 400 },
        );
      }
    }

    // Create Product (not Listing)
    const productId = randomUUID();
    console.log('[Products Create API] Creating product with:', {
      productId,
      title: titleStr,
      category: cat,
      priceCents: priceCentsNum,
      isActive: publishState.isActive,
      finalIsPublic,
      publishBlocked: publishState.publishBlocked,
      sellerProfileId
    });
    
    const result = await prisma.product.create({
      data: {
        id: productId,
        title: titleStr,
        description: descStr,
        priceCents: priceCentsNum,
        category: cat as any,
        unit: 'PORTION', // Default unit
        delivery: delivery as any,
        isActive: publishState.isActive,
        displayNameType: displayNameType === 'firstname' ? 'first' : 
                        displayNameType === 'lastname' ? 'last' : 
                        displayNameType === 'username' ? 'username' : 'full',
        subcategory: v2Resolved.subcategory,
        specializations: v2Resolved.specializations,
        acceptedSpecializations: v2Resolved.acceptedSpecializations,
        availabilityDate: availabilityDate ? new Date(availabilityDate) : null,
        isFutureProduct: Boolean(isFutureProduct),
        pickupAddress: pickupAddress || null,
        pickupLat: resolvedPickupLat,
        pickupLng: resolvedPickupLng,
        sellerCanDeliver: Boolean(sellerCanDeliver),
        deliveryRadiusKm: deliveryRadiusKm !== undefined && deliveryRadiusKm !== null ? Number(deliveryRadiusKm) : null,
        stock: stockValue,
        maxStock: maxStock !== undefined && maxStock !== null ? Number(maxStock) : null,
        tags: Array.isArray(tags) ? tags.filter((tag: string) => tag && tag.trim().length > 0) : [],
        orderMethod,
        listingIntent: v2Resolved.listingIntent,
        marketplaceCategory: v2Resolved.marketplaceCategory,
        priceModel: v2Resolved.priceModel,
        acceptHomeCheffPayment: v2Resolved.acceptHomeCheffPayment,
        acceptDirectContact: v2Resolved.acceptDirectContact,
        fulfillmentOptions: fulfillmentForStore as object,
        barterOpenness: v2Resolved.barterOpenness,
        placeName: placeNameStr || null,
        useProfileLocation:
          useProfileLocationRaw !== false && useProfileLocationRaw !== 'false',
        weightKg: parcelFields.weightKg,
        weightGrams: parcelFields.weightGrams,
        lengthCm: parcelFields.lengthCm,
        widthCm: parcelFields.widthCm,
        heightCm: parcelFields.heightCm,
        parcelPreset: parcelFields.parcelPreset,
        allergens: allergenUpdate?.allergens ?? [],
        allergensConfirmedAt: allergenUpdate?.allergensConfirmedAt ?? null,
        sellerContributionTypes: contribution.sellerContributionTypes,
        sellerContributionNote: contribution.sellerContributionNote,
        sellerContributionUpdatedAt:
          contribution.sellerContributionTypes.length > 0 ||
          contribution.sellerContributionNote
            ? new Date()
            : null,
        madeToConsumerSpecifications: body.madeToConsumerSpecifications === true,
        rapidlyPerishable: body.rapidlyPerishable === true,
        sellerId: sellerProfileId!,
        Image: {
          create: validImageUrls.map((url: string, i: number) => ({
            id: randomUUID(),
            fileUrl: url,
            sortOrder: i,
          })),
        },
        ...(video && video.url && {
          Video: {
            create: {
              id: randomUUID(),
              url: video.url,
              thumbnail: video.thumbnail || null,
              duration: video.duration ? Math.round(video.duration) : null,
              fileSize: null
            }
          }
        })
      },
      include: {
        Image: true,
        Video: true,
        seller: {
          include: {
            User: {
              select: {
                name: true,
                username: true,
                profileImage: true
              }
            }
          }
        }
      },
    });

    // A marketplace offer stays a Product. A Dish is published only when this
    // request actually included a structured inspiration guide.
    const tagList = Array.isArray(tags)
      ? tags.filter((tag: string) => tag && tag.trim().length > 0)
      : [];
    const growthPhotoList = Array.isArray(growthPhotos) ? growthPhotos : [];
    const stepPhotoList = Array.isArray(stepPhotos) ? stepPhotos : [];
    const materialList = Array.isArray(materials)
      ? materials.filter((m: unknown) => typeof m === 'string' && m.trim().length > 0)
      : [];

    if (cat === 'GROWN' && offerCarriesStructuredGuide('GROWN', {
      notes,
      plantType,
      soilType,
      plantDate,
      harvestDate,
      plantDistance,
      growthDuration,
      growthPhotos: growthPhotoList,
    })) {
      await prisma.dish.upsert({
        where: { id: productId },
        create: {
          id: productId,
          userId: user.id,
          title: titleStr,
          description: descStr || null,
          status: 'PUBLISHED',
          category: 'GROWN',
          subcategory: subcategory || null,
          tags: tagList,
          priceCents: priceCentsNum,
          deliveryMode: delivery as any,
          place: pickupAddress || null,
          lat: pickupLat !== undefined && pickupLat !== null ? Number(pickupLat) : null,
          lng: pickupLng !== undefined && pickupLng !== null ? Number(pickupLng) : null,
          stock: stockValue,
          maxStock: maxStock !== undefined && maxStock !== null ? Number(maxStock) : null,
          ingredients: [],
          instructions: [],
          plantType: typeof plantType === 'string' ? plantType : null,
          sunlight: typeof sunlight === 'string' ? sunlight : null,
          waterNeeds: typeof waterNeeds === 'string' ? waterNeeds : null,
          harvestDate: typeof harvestDate === 'string' ? harvestDate : null,
          location: typeof location === 'string' ? location : null,
          growthDuration:
            growthDuration !== undefined && growthDuration !== null && growthDuration !== ''
              ? Number(growthDuration)
              : null,
          plantDate: typeof plantDate === 'string' ? plantDate : null,
          soilType: typeof soilType === 'string' ? soilType : null,
          plantDistance: typeof plantDistance === 'string' ? plantDistance : null,
          difficulty: typeof difficulty === 'string' ? difficulty : null,
          notes: typeof notes === 'string' ? notes : null,
          photos: {
            create: validImageUrls.map((url: string, i: number) => ({
              id: randomUUID(),
              url,
              idx: i,
              isMain: i === 0,
            })),
          },
          ...(growthPhotoList.length > 0 && {
            growthPhotos: {
              create: growthPhotoList.map((photo: any, index: number) => ({
                id: randomUUID(),
                url: photo.url,
                phaseNumber: photo.phaseNumber || index + 1,
                idx: index,
                description: photo.description || null,
              })),
            },
          }),
          ...(video && video.url && {
            videos: {
              create: {
                id: randomUUID(),
                url: video.url,
                thumbnail: video.thumbnail || null,
                duration: video.duration ? Math.round(video.duration) : null,
                fileSize: null,
              },
            },
          }),
        },
        update: {
          title: titleStr,
          description: descStr || null,
          subcategory: subcategory || null,
          tags: tagList,
          priceCents: priceCentsNum,
          plantType: typeof plantType === 'string' ? plantType : null,
          sunlight: typeof sunlight === 'string' ? sunlight : null,
          waterNeeds: typeof waterNeeds === 'string' ? waterNeeds : null,
          harvestDate: typeof harvestDate === 'string' ? harvestDate : null,
          location: typeof location === 'string' ? location : null,
          growthDuration:
            growthDuration !== undefined && growthDuration !== null && growthDuration !== ''
              ? Number(growthDuration)
              : null,
          plantDate: typeof plantDate === 'string' ? plantDate : null,
          soilType: typeof soilType === 'string' ? soilType : null,
          plantDistance: typeof plantDistance === 'string' ? plantDistance : null,
          difficulty: typeof difficulty === 'string' ? difficulty : null,
          notes: typeof notes === 'string' ? notes : null,
        },
      });
    }

    if (cat === 'CHEFF' && offerCarriesStructuredGuide('CHEFF', { ingredients, instructions })) {
      const ingredientList = Array.isArray(ingredients)
        ? ingredients.filter((ing: unknown) => typeof ing === 'string' && ing.trim().length > 0)
        : [];
      const instructionList = Array.isArray(instructions)
        ? instructions.filter((ins: unknown) => typeof ins === 'string' && ins.trim().length > 0)
        : [];
      const mealSubcategory =
        (typeof subcategory === 'string' && subcategory.trim()) ||
        (typeof mealType === 'string' && mealType.trim()) ||
        null;

      await prisma.dish.upsert({
        where: { id: productId },
        create: {
          id: productId,
          userId: user.id,
          title: titleStr,
          description: descStr || null,
          status: 'PUBLISHED',
          category: 'CHEFF',
          subcategory: mealSubcategory,
          tags: tagList,
          priceCents: priceCentsNum,
          deliveryMode: delivery as any,
          place: pickupAddress || null,
          lat: pickupLat !== undefined && pickupLat !== null ? Number(pickupLat) : null,
          lng: pickupLng !== undefined && pickupLng !== null ? Number(pickupLng) : null,
          stock: stockValue,
          maxStock: maxStock !== undefined && maxStock !== null ? Number(maxStock) : null,
          ingredients: ingredientList,
          instructions: instructionList,
          prepTime:
            prepTime !== undefined && prepTime !== null && prepTime !== ''
              ? Number(prepTime)
              : null,
          servings:
            servings !== undefined && servings !== null && servings !== ''
              ? Number(servings)
              : null,
          difficulty: typeof difficulty === 'string' ? difficulty : null,
          photos: {
            create: validImageUrls.map((url: string, i: number) => ({
              id: randomUUID(),
              url,
              idx: i,
              isMain: i === 0,
            })),
          },
          ...(stepPhotoList.length > 0 && {
            stepPhotos: {
              create: stepPhotoList.map((photo: any, index: number) => ({
                id: randomUUID(),
                url: photo.url,
                stepNumber: photo.stepNumber ?? index + 1,
                idx: photo.idx ?? index,
                description: photo.description || null,
              })),
            },
          }),
          ...(video && video.url && {
            videos: {
              create: {
                id: randomUUID(),
                url: video.url,
                thumbnail: video.thumbnail || null,
                duration: video.duration ? Math.round(video.duration) : null,
                fileSize: null,
              },
            },
          }),
        },
        update: {
          title: titleStr,
          description: descStr || null,
          subcategory: mealSubcategory,
          tags: tagList,
          priceCents: priceCentsNum,
          ingredients: ingredientList,
          instructions: instructionList,
          prepTime:
            prepTime !== undefined && prepTime !== null && prepTime !== ''
              ? Number(prepTime)
              : null,
          servings:
            servings !== undefined && servings !== null && servings !== ''
              ? Number(servings)
              : null,
          difficulty: typeof difficulty === 'string' ? difficulty : null,
        },
      });
    }

    if (cat === 'DESIGNER' && offerCarriesStructuredGuide('DESIGNER', {
      materials,
      instructions,
      notes,
    })) {
      await prisma.dish.upsert({
        where: { id: productId },
        create: {
          id: productId,
          userId: user.id,
          title: titleStr,
          description: descStr || null,
          status: 'PUBLISHED',
          category: 'DESIGNER',
          subcategory: subcategory || null,
          tags: tagList,
          priceCents: priceCentsNum,
          deliveryMode: delivery as any,
          place: pickupAddress || null,
          lat: pickupLat !== undefined && pickupLat !== null ? Number(pickupLat) : null,
          lng: pickupLng !== undefined && pickupLng !== null ? Number(pickupLng) : null,
          stock: stockValue,
          maxStock: maxStock !== undefined && maxStock !== null ? Number(maxStock) : null,
          materials: materialList,
          instructions: Array.isArray(instructions)
            ? instructions.filter((ins: unknown) => typeof ins === 'string' && ins.trim().length > 0)
            : [],
          dimensions: typeof dimensions === 'string' ? dimensions : null,
          notes: typeof notes === 'string' ? notes : null,
          ingredients: [],
          photos: {
            create: validImageUrls.map((url: string, i: number) => ({
              id: randomUUID(),
              url,
              idx: i,
              isMain: i === 0,
            })),
          },
          ...(video && video.url && {
            videos: {
              create: {
                id: randomUUID(),
                url: video.url,
                thumbnail: video.thumbnail || null,
                duration: video.duration ? Math.round(video.duration) : null,
                fileSize: null,
              },
            },
          }),
        },
        update: {
          title: titleStr,
          description: descStr || null,
          subcategory: subcategory || null,
          tags: tagList,
          priceCents: priceCentsNum,
          materials: materialList,
          instructions: Array.isArray(instructions)
            ? instructions.filter((ins: unknown) => typeof ins === 'string' && ins.trim().length > 0)
            : [],
          dimensions: typeof dimensions === 'string' ? dimensions : null,
          notes: typeof notes === 'string' ? notes : null,
        },
      });
    }

    // Verify product was created correctly
    console.log('[Products Create API] ✅ Product created successfully:', {
      id: result.id,
      title: result.title,
      isActive: result.isActive,
      category: result.category,
      sellerId: result.sellerId
    });
    
    // Double-check by fetching the product from database
    const verifyProduct = await prisma.product.findUnique({
      where: { id: result.id },
      select: { id: true, title: true, isActive: true, category: true, sellerId: true }
    });
    
    if (verifyProduct) {
      console.log('[Products Create API] ✅ Verified product in database:', {
        id: verifyProduct.id,
        isActive: verifyProduct.isActive,
        matches: verifyProduct.isActive === publishState.isActive
      });
      
      if (verifyProduct.isActive !== publishState.isActive) {
        console.error('[Products Create API] ⚠️ WARNING: isActive mismatch! Expected:', publishState.isActive, 'Got:', verifyProduct.isActive);
      }
    } else {
      console.error('[Products Create API] ❌ ERROR: Product not found in database after creation!');
    }

    const grantedRole = sellerRoleForCommercialOffer(
      v2Resolved.listingIntent,
      cat,
      v2Resolved.marketplaceCategory,
      v2Resolved.specializations,
      {
        priceModel: v2Resolved.priceModel,
        fulfillmentOptions: v2Resolved.fulfillmentOptions,
        subcategory: v2Resolved.subcategory,
      },
    );
    if (grantedRole) {
      const nextRoles = unionSellerRoles(user.sellerRoles, grantedRole);
      if (nextRoles.added) {
        await prisma.user.update({
          where: { id: user.id },
          data: { sellerRoles: nextRoles.roles },
        });
      }
    }

    if (sellerProfileId && resolvedPickupLat != null && resolvedPickupLng != null) {
      await syncSellerProfileCoordsIfEmpty(sellerProfileId, {
        lat: resolvedPickupLat,
        lng: resolvedPickupLng,
      }).catch((e) => console.warn('[Products Create] seller coords sync', e));
    } else if (sellerProfileId && user.lat != null && user.lng != null) {
      await syncSellerProfileCoordsIfEmpty(sellerProfileId, {
        lat: user.lat,
        lng: user.lng,
      }).catch((e) => console.warn('[Products Create] seller coords sync from user', e));
    }

    // Send notifications to followers
    if (sellerProfileId) {
      try {
        await fetch(`${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/notifications/new-product`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            productId: result.id,
            sellerId: sellerProfileId
          })
        });
      } catch (notificationError) {
        console.error('Failed to send notifications:', notificationError);
        // Don't fail the product creation if notifications fail
      }
    }

    // Generate initial analytics data for the new product
    try {
      // Create a "product created" event
      await prisma.analyticsEvent.create({
        data: {
          eventType: 'CREATE',
          entityType: 'PRODUCT',
          entityId: result.id,
          userId: user.id,
          metadata: {
            category: cat,
            title: titleStr,
            priceCents: priceCentsNum,
            sellerId: sellerProfileId,
            createdAt: new Date().toISOString()
          }
        }
      });

    } catch (analyticsError) {
      console.error('Failed to generate initial analytics data:', analyticsError);
      // Don't fail the product creation if analytics fail
    }

    void awardProductLifecycleHcp(user.id, result.id, result.Image?.length ?? 0).catch((e) =>
      console.warn('[gamification] product lifecycle', e),
    );

    if (result.isActive) {
      await recordListingPublished({
        userId: user.id,
        productId: result.id,
        category: result.category,
        marketplaceCategory: result.marketplaceCategory,
      }).catch((e) => console.warn('[acquisition] listing_published', e));
      void maybeActivateSellerFromPublishedListing(
        user.id,
        productToListingQualityInput({
          ...result,
          seller: {
            displayName: user.SellerProfile?.displayName ?? user.name,
            bio: user.SellerProfile?.bio ?? user.bio,
            lat: user.SellerProfile?.lat ?? user.lat,
            lng: user.SellerProfile?.lng ?? user.lng,
            User: { city: user.city },
          },
        }),
      ).catch((e) => console.warn('[acquisition] seller activation', e));
      const qualityInput = productToListingQualityInput({
        ...result,
        seller: {
          displayName: user.SellerProfile?.displayName ?? user.name,
          bio: user.SellerProfile?.bio ?? user.bio,
          lat: user.SellerProfile?.lat ?? user.lat,
          lng: user.SellerProfile?.lng ?? user.lng,
          User: { city: user.city },
        },
      });
      await qualifyFirstValidListingReward({
        userId: user.id,
        productId: result.id,
        isActive: result.isActive,
        integrityStatus: (result as { integrityStatus?: string | null }).integrityStatus ?? 'ACTIVE',
        qualityScore: scoreListingQuality(qualityInput).score,
        cookieHeader: req.headers.get('cookie'),
      }).catch((e) => console.warn('[hc-campaign] first listing', e));
    }

    if (shouldRevalidateAfterProductMutation(null, result)) {
      revalidatePublicFeedCache('product:create');
    }

    // Return product with explicit isActive field
    return NextResponse.json({ 
      ok: true, 
      product: {
        ...result,
        isActive: result.isActive
      },
      item: result,
      publishBlocked: publishState.publishBlocked,
      publishBlockReason: publishState.publishBlockReason ?? null,
    }, { status: 201 });
  } catch (err: any) {
    console.error('❌ [Products Create API] Create product failed:', err);
    console.error('❌ [Products Create API] Error details:', {
      message: err?.message,
      code: err?.code,
      stack: err?.stack,
      name: err?.name
    });
    
    // Provide more helpful error messages
    if (err?.code === 'P2002') {
      return NextResponse.json({ error: 'Dit product bestaat al' }, { status: 400 });
    }
    
    if (err?.code === 'P2003') {
      return NextResponse.json({ error: 'Ongeldige relatie met seller profile' }, { status: 400 });
    }
    
    if (err?.message?.includes('required')) {
      return NextResponse.json({ error: 'Ontbrekende verplichte velden: ' + err.message }, { status: 400 });
    }
    
    return NextResponse.json({ 
      error: err?.message || 'Serverfout bij aanmaken product',
      details: process.env.NODE_ENV === 'development' ? String(err) : undefined
    }, { status: 500 });
  }
}
