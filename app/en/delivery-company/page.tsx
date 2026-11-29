import ProgrammaticSeoLandingPage from '@/components/seo/ProgrammaticSeoLandingPage';
import { buildProgrammaticLandingMetadata } from '@/lib/seo/buildProgrammaticLandingMetadata';
import { DELIVERY_COMPANY_PATHS, deliveryPublicLanguages } from '@/lib/seo/delivery-public';

const PATH = DELIVERY_COMPANY_PATHS.en;

export async function generateMetadata() {
  return buildProgrammaticLandingMetadata(PATH, 'deliveryCompanyPage', undefined, {
    language: 'en',
    languages: deliveryPublicLanguages(DELIVERY_COMPANY_PATHS),
  });
}

export default function DeliveryCompanyEnglishPage() {
  return <ProgrammaticSeoLandingPage namespace="deliveryCompanyPage" contentLanguage="en" pagePath={PATH} />;
}