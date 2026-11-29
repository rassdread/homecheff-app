import type { Metadata } from 'next';
import { Suspense } from 'react';
import { StandaloneDeliveryRequest } from '@/components/delivery/StandaloneDeliveryRequest';
import DeliveryRequestPublicIntro from '@/components/delivery/DeliveryRequestPublicIntro';
import { deliveryRequestMetadata } from '@/lib/seo/deliveryRequestMetadata';
import { transportProposalsEnabled } from '@/lib/delivery/transport-job';

export async function generateMetadata({
  searchParams,
}: {
  searchParams?: { request?: string };
}): Promise<Metadata> {
  return deliveryRequestMetadata('nl', Boolean(searchParams?.request));
}

export default function StandaloneDeliveryPage({
  searchParams,
}: {
  searchParams?: { request?: string };
}) {
  return (
    <>
      <DeliveryRequestPublicIntro lang="nl" />
      <div id="bezorgaanvraag">
        <Suspense fallback={null}>
          <StandaloneDeliveryRequest
            transportEnabled={transportProposalsEnabled()}
            initialRequestId={searchParams?.request || ''}
            suppressPublicIntro
            lockedLanguage="nl"
          />
        </Suspense>
      </div>
    </>
  );
}
