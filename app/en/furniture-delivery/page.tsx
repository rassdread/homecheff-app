import ProgrammaticSeoLandingPage from '@/components/seo/ProgrammaticSeoLandingPage';
import { buildProgrammaticLandingMetadata } from '@/lib/seo/buildProgrammaticLandingMetadata';
import { FURNITURE_DELIVERY_PATHS, deliveryPublicLanguages } from '@/lib/seo/delivery-public';

const PATH = FURNITURE_DELIVERY_PATHS.en;

export async function generateMetadata() {
  return buildProgrammaticLandingMetadata(PATH, 'furnitureDeliveryPage', undefined, {
    language: 'en',
    languages: deliveryPublicLanguages(FURNITURE_DELIVERY_PATHS),
  });
}

export default function FurnitureDeliveryEnglishPage() {
  return <ProgrammaticSeoLandingPage namespace="furnitureDeliveryPage" contentLanguage="en" pagePath={PATH} />;
}
