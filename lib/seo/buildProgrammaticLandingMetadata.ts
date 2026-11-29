import type { Metadata } from "next";
import {
  getCurrentDomain,
  seoHreflangLanguagesOnEu,
} from "@/lib/seo/metadata";
import { getProgrammaticSeoMeta } from "@/lib/i18n/translations";

/** Dutch slugs stay Dutch without a locale cookie. English lives under /en. */
function languageForProgrammaticPath(path: string): "nl" | "en" {
  return path === "/en" || path.startsWith("/en/") ? "en" : "nl";
}

export async function buildProgrammaticLandingMetadata(
  path: string,
  namespace: string,
  vars?: Record<string, string>,
  options?: { language?: 'nl' | 'en'; languages?: Record<string, string> },
): Promise<Metadata> {
  const lang = options?.language ?? languageForProgrammaticPath(path);
  const { title, description } = getProgrammaticSeoMeta(namespace, lang, vars);
  const currentDomain = await getCurrentDomain();
  const canonical = `${currentDomain}${path}`;

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: options?.languages ?? seoHreflangLanguagesOnEu(path),
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: "HomeCheff",
      locale: lang === "en" ? "en_US" : "nl_NL",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    robots: { index: true, follow: true },
  };
}
