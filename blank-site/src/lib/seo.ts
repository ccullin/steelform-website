import type { Metadata } from "next";
import { getGlobalSettings } from "@/lib/sanity/queries/globalSettingsQuery";
import { socialImageUrl } from "@/lib/sanity/image";

export const MAX_DESCRIPTION_LENGTH = 150;
export const DEFAULT_SITE_NAME = "Steelform Engineering";
export const DEFAULT_DESCRIPTION =
  "Steelform Engineering provides custom steel fabrication and engineered solutions for earthmoving, mining and industrial projects in Melbourne.";
const DEFAULT_OG_IMAGE_PATH = "/branding/og-image.png";
const DEFAULT_SITE_ORIGIN = "https://www.steelformengineering.com.au";

export interface GlobalSettingsData {
  businessName?: string | null;
  siteUrl?: string | null;
  seo?: {
    titleSuffix?: string | null;
    defaultDescription?: string | null;
    siteOgImage?: Parameters<typeof socialImageUrl>[0];
  } | null;
}

export interface SeoInput {
  seoTitle?: string | null;
  seoDescription?: string | null;
  titleFallback: string;
  descriptionFallback?: string | null;
  path: string;
  ogImage?: string | null;
  ogImageAlt?: string | null;
  ogType?: "website" | "article";
  siteName?: string | null;
  siteUrl?: string | null;
  /** Set true on routes like `/` where you don't want the root template suffix appended to the fallback. */
  skipTemplateOnFallback?: boolean;
}

export function resolveSiteOrigin(siteUrl?: string | null): string {
  for (const candidate of [siteUrl, process.env.NEXT_PUBLIC_SITE_URL]) {
    if (!candidate) continue;
    try {
      const url = new URL(candidate.trim());
      if (url.protocol === "https:" || url.protocol === "http:") return url.origin;
    } catch {
      // Fall back to the next configured origin.
    }
  }
  return DEFAULT_SITE_ORIGIN;
}

export function resolveUrl(pathOrUrl: string, siteUrl?: string | null): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const normalizedPath = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${resolveSiteOrigin(siteUrl)}${normalizedPath}`;
}

export function truncateDescription(
  value: string | null | undefined,
  max = MAX_DESCRIPTION_LENGTH
): string {
  if (!value || max < 1) return "";
  const trimmed = value.trim().replace(/\s+/g, " ");
  if (trimmed.length <= max) return trimmed;

  // Reserve one character for the ellipsis and avoid splitting a surrogate pair.
  const prefix = trimmed.slice(0, max - 1).replace(/[\uD800-\uDBFF]$/u, "");
  const lastSpace = prefix.lastIndexOf(" ");
  const text = lastSpace > Math.floor(max * 0.6) ? prefix.slice(0, lastSpace) : prefix;
  return `${text.trimEnd()}…`;
}

export function buildSeo(input: SeoInput): Metadata {
  const {
    seoTitle,
    seoDescription,
    titleFallback,
    descriptionFallback,
    path,
    ogImage,
    ogImageAlt,
    ogType = "website",
    siteName,
    siteUrl,
    skipTemplateOnFallback = false,
  } = input;

  const canonicalUrl = resolveUrl(path, siteUrl);
  const resolvedOgImage = resolveUrl(ogImage?.trim() || DEFAULT_OG_IMAGE_PATH, siteUrl);
  const imageAlt = ogImageAlt?.trim() || (!ogImage?.trim() ? DEFAULT_SITE_NAME : undefined);

  const customTitle = seoTitle?.trim();
  const effectiveTitle = customTitle || titleFallback;
  const titleMetadata: Metadata["title"] = customTitle
    ? { absolute: customTitle }
    : skipTemplateOnFallback
      ? { absolute: titleFallback }
      : titleFallback;

  const description =
    truncateDescription(seoDescription) ||
    truncateDescription(descriptionFallback) ||
    DEFAULT_DESCRIPTION;

  return {
    title: titleMetadata,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: ogType,
      url: canonicalUrl,
      siteName: siteName?.trim() || DEFAULT_SITE_NAME,
      title: effectiveTitle,
      description,
      images: [{ url: resolvedOgImage, width: 1200, height: 630, alt: imageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: effectiveTitle,
      description,
      images: [{ url: resolvedOgImage, alt: imageAlt }],
    },
  };
}

export async function buildSeoWithGlobals(input: SeoInput): Promise<Metadata> {
  let settings: GlobalSettingsData | undefined;

  try {
    settings = await getGlobalSettings();
  } catch {
    settings = undefined;
  }

  const siteName =
    input.siteName?.trim() ||
    settings?.businessName?.trim() ||
    settings?.seo?.titleSuffix?.trim() ||
    DEFAULT_SITE_NAME;
  const pageOgImage = input.ogImage?.trim();

  return buildSeo({
    ...input,
    siteUrl: input.siteUrl?.trim() || settings?.siteUrl,
    siteName,
    descriptionFallback:
      input.descriptionFallback?.trim() ||
      settings?.seo?.defaultDescription?.trim(),
    ogImage: pageOgImage || socialImageUrl(settings?.seo?.siteOgImage),
    ogImageAlt: pageOgImage ? input.ogImageAlt : siteName,
  });
}