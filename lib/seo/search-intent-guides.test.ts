import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { lookupProgrammaticString } from "@/lib/i18n/translations";
import { SEO_LANDING_BLOCKS } from "@/lib/seo/seoLandingBlocks";
import { studioLandingPage, growthLandingPage } from "@/lib/i18n/ecosystemParticipationSources";

test("broad side-income guide names the real routes and refuses paid views", () => {
  const title = lookupProgrammaticString("bijverdienenVanuitHuisPage", "title", "nl");
  const intro = lookupProgrammaticString("bijverdienenVanuitHuisPage", "intro", "nl") ?? "";
  assert.match(title ?? "", /talent, netwerk of eigen aanbod/);
  assert.match(intro, /affiliateprogramma/);
  assert.match(intro, /betaalt niet voor views/);
  assert.match(intro, /geen cryptoroute/);
  assert.match(
    lookupProgrammaticString("bijverdienenVanuitHuisPage", "secRoutesBody", "nl") ?? "",
    /Bezorgen/,
  );
  const hrefs: string[] = SEO_LANDING_BLOCKS.bijverdienenVanuitHuisPage.flatMap((block) =>
    block.type === "linkRow" ? block.links.map((link) => link.href) : [],
  );
  for (const href of ["/affiliate", "/studio", "/bezorger-worden", "/werken-bij", "/verdiencheck"]) {
    assert.ok(hrefs.includes(href), href);
  }
});

test("dropshipping pages stay distinct and affiliate duration is not a fixed year", () => {
  const own = lookupProgrammaticString("homeEarningPage", "sectionOwnVsAffiliateText", "nl") ?? "";
  const alt = lookupProgrammaticString("dropshippingAlternativePage", "secPlatformsBody", "nl") ?? "";
  assert.match(own, /iets dat jij zelf maakt/);
  assert.match(alt, /Verdienen zonder dropshipping/);
  assert.notEqual(own, alt);
  const guide = readFileSync(
    new URL("../../components/affiliate/AffiliateBeginnerGuide.tsx", import.meta.url),
    "utf8",
  );
  assert.match(guide, /kwalificerende betaalde/);
  assert.doesNotMatch(guide, /12 maanden|kalenderjaar|levenslang|365/);
});

test("studio and growth answer the practical question without copying the ZZP guide", () => {
  assert.match(studioLandingPage.practiceBody.nl, /foto/);
  assert.match(studioLandingPage.practiceBody.nl, /betaalt je niet/);
  assert.match(studioLandingPage.aiBody.nl, /Geen betaalde views/);
  assert.match(growthLandingPage.customersBody.nl, /herhaalt die gids niet/);
  assert.match(
    lookupProgrammaticString("earnLocallyPage", "sectionServicesBody", "nl") ?? "",
    /€35/,
  );
  assert.match(
    lookupProgrammaticString("cookingEarningPage", "secPriceBody", "nl") ?? "",
    /voorbeeldbedrag/,
  );
});
