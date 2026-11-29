import ProgrammaticSeoLandingPage from '@/components/seo/ProgrammaticSeoLandingPage';
import { buildProgrammaticLandingMetadata } from '@/lib/seo/buildProgrammaticLandingMetadata';
import { DELIVERY_HUB_PATHS, deliveryPublicLanguages } from '@/lib/seo/delivery-public';

const PATH = DELIVERY_HUB_PATHS.en;

export async function generateMetadata() {
  return buildProgrammaticLandingMetadata(PATH, 'deliveryChoicePage', undefined, {
    language: 'en',
    languages: deliveryPublicLanguages(DELIVERY_HUB_PATHS),
  });
}

export default function PickupAndDeliveryPage() {
  return <ProgrammaticSeoLandingPage namespace="deliveryChoicePage" contentLanguage="en" pagePath={PATH} />;
}
