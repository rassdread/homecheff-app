import ProgrammaticSeoLandingPage from '@/components/seo/ProgrammaticSeoLandingPage';
import { buildProgrammaticLandingMetadata } from '@/lib/seo/buildProgrammaticLandingMetadata';
import { DELIVERY_HUB_PATHS, deliveryPublicLanguages } from '@/lib/seo/delivery-public';

const PATH = DELIVERY_HUB_PATHS.nl;

export async function generateMetadata() {
  return buildProgrammaticLandingMetadata(PATH, 'deliveryChoicePage', undefined, {
    language: 'nl',
    languages: deliveryPublicLanguages(DELIVERY_HUB_PATHS),
  });
}

export default function DeliveryHubPage() {
  return <ProgrammaticSeoLandingPage namespace="deliveryChoicePage" contentLanguage="nl" pagePath={PATH} />;
}
