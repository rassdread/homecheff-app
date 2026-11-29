import ProgrammaticSeoLandingPage from '@/components/seo/ProgrammaticSeoLandingPage';
import { buildProgrammaticLandingMetadata } from '@/lib/seo/buildProgrammaticLandingMetadata';
import { DELIVERY_COMPANY_PATHS, deliveryPublicLanguages } from '@/lib/seo/delivery-public';

const PATH = DELIVERY_COMPANY_PATHS.nl;

export async function generateMetadata() {
  return buildProgrammaticLandingMetadata(PATH, 'deliveryCompanyPage', undefined, {
    language: 'nl',
    languages: deliveryPublicLanguages(DELIVERY_COMPANY_PATHS),
  });
}

export default function DeliveryCompanyPage() {
  return <ProgrammaticSeoLandingPage namespace="deliveryCompanyPage" contentLanguage="nl" pagePath={PATH} />;
}
