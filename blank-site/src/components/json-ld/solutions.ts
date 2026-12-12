import { getGlobalSettings } from "@/lib/sanity/queries/globalSettingsQuery";
import { resolveUrl } from "@/lib/seo";
import type { JsonLdObject } from "@/components/json-ld";

export interface ParentSolutionSchemaInput {
  name: string;
  url: string;
  description?: string;
  image?: string;
  providerName?: string;
}

export interface BuildParentSolutionJsonLdInput {
  parentSlug: string;
  name: string;
  description?: string;
  image?: string;
  providerName?: string;
}

export interface ChildSolutionSchemaInput {
  name: string;
  url: string;
  description?: string;
  image?: string;
  categoryName?: string;
  providerName?: string;
}

export interface BuildChildSolutionJsonLdInput {
  parentSlug: string;
  childSlug: string;
  name: string;
  description?: string;
  image?: string;
  categoryName?: string;
  providerName?: string;
}

function normalizeSlugSegment(slug: string): string {
  return slug.replace(/^\/+|\/+$/g, "");
}

/** OfferCatalog schema for parent solution categories (e.g., excavator-buckets). */
export function parentSolutionSchema(
  opts: ParentSolutionSchemaInput
): JsonLdObject {
  const schema: JsonLdObject = {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: opts.name,
    url: opts.url,
  };

  if (opts.description) schema.description = opts.description;
  if (opts.image) schema.image = opts.image;
  if (opts.providerName) {
    schema.provider = {
      "@type": "Organization",
      name: opts.providerName,
    };
  }

  return schema;
}

/** Service schema for child solution offerings (e.g., mud-bucket). */
export function childSolutionSchema(
  opts: ChildSolutionSchemaInput
): JsonLdObject {
  const schema: JsonLdObject = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: opts.name,
    url: opts.url,
  };

  if (opts.description) schema.description = opts.description;
  if (opts.image) schema.image = opts.image;
  if (opts.categoryName) schema.category = opts.categoryName;
  if (opts.providerName) {
    schema.provider = {
      "@type": "Organization",
      name: opts.providerName,
    };
  }

  return schema;
}

/**
 * Resolves global settings and builds JSON-LD for a parent solution page
 * (such as excavator-buckets, excavator-attachments, or mining-and-recycling).
 */
export async function buildParentSolutionJsonLd(
  input: BuildParentSolutionJsonLdInput
): Promise<JsonLdObject> {
  const settings = await getGlobalSettings().catch(() => undefined);
  const cleanParentSlug = normalizeSlugSegment(input.parentSlug);
  const resolvedProviderName =
    input.providerName || settings?.siteName || settings?.organizationName;

  return parentSolutionSchema({
    name: input.name,
    description: input.description,
    image: input.image,
    providerName: resolvedProviderName,
    url: resolveUrl(`/solutions/${cleanParentSlug}`, settings?.siteUrl),
  });
}

/**
 * Resolves global settings and builds Service JSON-LD for a child solution page
 * (such as mud-bucket under excavator-buckets).
 */
export async function buildChildSolutionJsonLd(
  input: BuildChildSolutionJsonLdInput
): Promise<JsonLdObject> {
  const settings = await getGlobalSettings().catch(() => undefined);
  const cleanParentSlug = normalizeSlugSegment(input.parentSlug);
  const cleanChildSlug = normalizeSlugSegment(input.childSlug);
  const resolvedProviderName =
    input.providerName || settings?.siteName || settings?.organizationName;

  return childSolutionSchema({
    name: input.name,
    description: input.description,
    image: input.image,
    categoryName: input.categoryName,
    providerName: resolvedProviderName,
    url: resolveUrl(
      `/solutions/${cleanParentSlug}/${cleanChildSlug}`,
      settings?.siteUrl
    ),
  });
}