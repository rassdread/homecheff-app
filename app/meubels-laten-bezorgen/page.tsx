import ProgrammaticSeoLandingPage from '@/components/seo/ProgrammaticSeoLandingPage';
import { buildProgrammaticLandingMetadata } from '@/lib/seo/buildProgrammaticLandingMetadata';
import { FURNITURE_DELIVERY_PATHS, deliveryPublicLanguages } from '@/lib/seo/delivery-public';

const PATH = FURNITURE_DELIVERY_PATHS.nl;

export async function generateMetadata() {
  return buildProgrammaticLandingMetadata(PATH, 'furnitureDeliveryPage', undefined, {
    language: 'nl',
    languages: deliveryPublicLanguages(FURNITURE_DELIVERY_PATHS),
  });
}

export default function FurnitureDeliveryPage() {
  return <ProgrammaticSeoLandingPage namespace="furnitureDeliveryPage" contentLanguage="nl" pagePath={PATH} />;
}
