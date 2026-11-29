import ProgrammaticSeoLandingPage from '@/components/seo/ProgrammaticSeoLandingPage';
import { buildProgrammaticLandingMetadata } from '@/lib/seo/buildProgrammaticLandingMetadata';
import { BUSINESS_DELIVERY_PATHS, deliveryPublicLanguages } from '@/lib/seo/delivery-public';

const PATH = BUSINESS_DELIVERY_PATHS.nl;

export async function generateMetadata() {
  return buildProgrammaticLandingMetadata(PATH, 'businessDeliveryPage', undefined, {
    language: 'nl',
    languages: deliveryPublicLanguages(BUSINESS_DELIVERY_PATHS),
  });
}

export default function BusinessDeliveryPage() {
  return <ProgrammaticSeoLandingPage namespace="businessDeliveryPage" contentLanguage="nl" pagePath={PATH} />;
}
