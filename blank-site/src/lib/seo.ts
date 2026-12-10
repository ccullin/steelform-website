import type { Metadata } from "next";
import { getGlobalSettings } from "@/lib/sanity/queries/globalSettingsQuery";
import { urlFor } from "@/lib/sanity/image";

export const MAX_DESCRIPTION_LENGTH = 150;

export interface GlobalSettingsData {
  businessName?: string | null;
  siteUrl?: string | null;
  seo?: {
    titleSuffix?: string | null;
    defaultDescription?: string | null;
    siteOgImage?: unknown;
  } | null;
}

export interface SeoInput {
  seoTitle?: string | null;
  seoDescription?: string | null;
  titleFallback: string;
  descriptionFallback?: string | null;
  path: string;
  ogImage?: string | null;
  siteName?: string | null;
  siteUrl?: string | null;
  /** Set true on routes like `/` where you don't want the root template suffix appended to the fallback. */
  skipTemplateOnFallback?: boolean;
}

function normalizeOrigin(url?: string | null): string {
  return (url ?? "").trim().replace(/\/+$/, "");
}

export function resolveUrl(pathOrUrl: string, siteUrl?: string | null): string {
  if (/^https?:\/\//i.test(pathOrUrl)) {
    return pathOrUrl;
  }
  const normalizedPath = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  const origin = normalizeOrigin(siteUrl);
  return origin ? `${origin}${normalizedPath}` : normalizedPath;
}

export function truncateDescription(
  value: string | null | undefined,
  max = MAX_DESCRIPTION_LENGTH
): string {
  if (!value) return "";
  const trimmed = value.trim().replace(/\s+/g, " ");
  if (trimmed.length <= max) return trimmed;

  const slice = trimmed.slice(0, max);
  const lastSpace = slice.lastIndexOf(" ");
  const cutAt = lastSpace > Math.floor(max * 0.6) ? lastSpace : max;
  return `${trimmed.slice(0, cutAt).trimEnd()}…`;
}

export function buildSeo(input: SeoInput): Metadata {
  const {
    seoTitle,
    seoDescription,
    titleFallback,
    descriptionFallback,
    path,
    ogImage,
    siteName,
    siteUrl,
    skipTemplateOnFallback = false,
  } = input;

  const canonicalPath = path.startsWith("/") ? path : `/${path}`;
  const canonicalUrl = resolveUrl(canonicalPath, siteUrl);
  const resolvedOgImage = ogImage?.trim()
    ? resolveUrl(ogImage.trim(), siteUrl)
    : undefined;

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
    "";

  const ogImages = resolvedOgImage
    ? [{ url: resolvedOgImage, width: 1200, height: 630 }]
    : undefined;

  return {
    title: titleMetadata,
    ...(description ? { description } : {}),
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "website",
      url: canonicalUrl,
      ...(siteName?.trim() ? { siteName: siteName.trim() } : {}),
      title: effectiveTitle,
      ...(description ? { description } : {}),
      ...(ogImages ? { images: ogImages } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: effectiveTitle,
      ...(description ? { description } : {}),
      ...(resolvedOgImage ? { images: [resolvedOgImage] } : {}),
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

  let globalOgImageUrl: string | undefined;
  if (settings?.seo?.siteOgImage) {
    try {
      globalOgImageUrl = urlFor(settings.seo.siteOgImage)
        .width(1200)
        .height(630)
        .fit("crop")
        .auto("format")
        .url();
    } catch {
      globalOgImageUrl = undefined;
    }
  }

  const merged: SeoInput = {
    ...input,
    siteUrl: input.siteUrl?.trim() || settings?.siteUrl,
    siteName:
      input.siteName?.trim() ||
      settings?.businessName?.trim() ||
      settings?.seo?.titleSuffix?.trim(),
    descriptionFallback:
      input.descriptionFallback?.trim() ||
      settings?.seo?.defaultDescription?.trim(),
    ogImage:
      input.ogImage?.trim() ||
      globalOgImageUrl,
  };

  return buildSeo(merged);
}