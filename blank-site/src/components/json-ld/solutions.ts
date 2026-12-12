import { getGlobalSettings } from "@/lib/sanity/queries/globalSettingsQuery";
import { resolveUrl } from "@/lib/seo";
import { childSolutionPath, parentSolutionPath } from "@/lib/solution-paths";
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

/** Service schema for the fabrication service described on a parent solution page. */
export function parentSolutionSchema(
  opts: ParentSolutionSchemaInput
): JsonLdObject {
  const schema: JsonLdObject = {
    "@context": "https://schema.org",
    "@type": "Service",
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
  const resolvedProviderName = input.providerName || settings?.businessName;

  return parentSolutionSchema({
    name: input.name,
    description: input.description,
    image: input.image,
    providerName: resolvedProviderName,
    url: resolveUrl(parentSolutionPath(input.parentSlug), settings?.siteUrl),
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
  const resolvedProviderName = input.providerName || settings?.businessName;

  return childSolutionSchema({
    name: input.name,
    description: input.description,
    image: input.image,
    categoryName: input.categoryName,
    providerName: resolvedProviderName,
    url: resolveUrl(
      childSolutionPath(input.parentSlug, input.childSlug),
      settings?.siteUrl
    ),
  });
}