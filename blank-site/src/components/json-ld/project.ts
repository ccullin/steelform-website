import { getGlobalSettings } from "@/lib/sanity/queries/globalSettingsQuery";
import { resolveUrl } from "@/lib/seo";
import type { JsonLdObject } from "@/components/json-ld";

export interface BuildProjectJsonLdInput {
  slug: string;
  name: string;
  description?: string;
  image?: string;
  providerName?: string;
}

/** Service schema for project / solution detail pages. */
export function projectSchema(opts: {
  name: string;
  url: string;
  description?: string;
  image?: string;
  providerName?: string;
}): JsonLdObject {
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

/**
 * Resolves the canonical project URL and provider name from global settings
 * and builds a Service JSON-LD object for project detail pages.
 */
export async function buildProjectJsonLd(
  input: BuildProjectJsonLdInput
): Promise<JsonLdObject> {
  const settings = await getGlobalSettings().catch(() => undefined);
  const normalizedSlug = input.slug.replace(/^\/+/, "");
  const resolvedProviderName =
    input.providerName || settings?.siteName || settings?.organizationName;

  return projectSchema({
    name: input.name,
    description: input.description,
    image: input.image,
    providerName: resolvedProviderName,
    url: resolveUrl(`/projects/${normalizedSlug}`, settings?.siteUrl),
  });
}