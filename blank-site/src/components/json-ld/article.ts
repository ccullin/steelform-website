import { getGlobalSettings } from "@/lib/sanity/queries/globalSettingsQuery";
import { resolveUrl } from "@/lib/seo";
import type { JsonLdObject } from "@/components/json-ld";

export interface ArticleSchemaInput {
  headline: string;
  url: string;
  description?: string;
  datePublished?: string;
  dateModified?: string;
  authorName?: string;
  image?: string;
}

export interface BuildArticleJsonLdInput {
  slug: string;
  headline: string;
  description?: string;
  image?: string;
}

/** Article schema for article / blog detail pages. */
export function articleSchema(opts: ArticleSchemaInput): JsonLdObject {
  const schema: JsonLdObject = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: opts.headline,
    url: opts.url,
  };

  if (opts.description) schema.description = opts.description;
  if (opts.datePublished) schema.datePublished = opts.datePublished;
  if (opts.dateModified) schema.dateModified = opts.dateModified;
  if (opts.authorName) {
    schema.author = {
      "@type": "Person",
      name: opts.authorName,
    };
  }
  if (opts.image) schema.image = opts.image;

  return schema;
}

/**
 * Resolves the canonical article URL from global settings and builds
 * an Article JSON-LD object for individual article pages.
 */
export async function buildArticleJsonLd(
  input: BuildArticleJsonLdInput
): Promise<JsonLdObject> {
  const settings = await getGlobalSettings().catch(() => undefined);
  const normalizedSlug = input.slug.replace(/^\/+/, "");

  return articleSchema({
    headline: input.headline,
    description: input.description,
    image: input.image,
    url: resolveUrl(`/articles/${normalizedSlug}`, settings?.siteUrl),
  });
}