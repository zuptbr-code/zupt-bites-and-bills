import { PUBLISHED_HOSTS } from "@/lib/bancos";

/**
 * Etapa 74 do plano do fechamento final (28/12/2026): the picture of a link sent on WhatsApp
 * (og:image). It is always a whole address of the published app: WhatsApp only reads those.
 */
export const SITE = `https://${PUBLISHED_HOSTS[0]}`;

export type LinkImage = { url: string; alt: string; width?: number; height?: number };

/** The Zupt picture: the logo on the Zupt green and what the Zupt delivers (public/). */
export const ZUPT_LINK_IMAGE: LinkImage = {
  url: `${SITE}/zupz-link.png`,
  alt: "Zupz: delivery de comida, mercado, farmácia e pet",
  width: 1200,
  height: 630,
};

/** A photo's whole address: as it is (https), or on the published app (/...); else null. */
export function wholeAddress(url: string | null | undefined) {
  const clean = url?.trim();
  if (!clean) return null;
  if (/^https:\/\//i.test(clean)) return clean;
  if (clean.startsWith("/") && !clean.startsWith("//")) return SITE + clean;
  return null;
}

/** The first photo that has a whole address; without one, the Zupt picture. */
export function linkImage(urls: (string | null | undefined)[], alt: string): LinkImage {
  for (const url of urls) {
    const whole = wholeAddress(url);
    if (whole) return { url: whole, alt };
  }
  return ZUPT_LINK_IMAGE;
}

/** The tags of the picture of the link (WhatsApp, Facebook, Instagram and X). */
export function imageMeta(image: LinkImage = ZUPT_LINK_IMAGE) {
  return [
    { property: "og:image", content: image.url },
    { property: "og:image:alt", content: image.alt },
    ...(image.width && image.height
      ? [
          { property: "og:image:width", content: String(image.width) },
          { property: "og:image:height", content: String(image.height) },
        ]
      : []),
    { name: "twitter:image", content: image.url },
  ];
}

/** The title and description tags every screen sets, and the picture of its link. */
export function pageHead(
  title: string,
  description: string,
  noindex = false,
  image: LinkImage = ZUPT_LINK_IMAGE,
) {
  return {
    meta: [
      { title },
      { name: "description", content: description },
      ...(noindex ? [{ name: "robots", content: "noindex" }] : []),
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...imageMeta(image),
    ],
  };
}
