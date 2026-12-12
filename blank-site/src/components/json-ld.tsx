import { getGlobalSettings } from '@/lib/sanity/queries/globalSettingsQuery' 
import { resolveUrl } from "@/lib/seo";

export type JsonLdObject = Record<string, unknown>;
export type JsonLdData = JsonLdObject | JsonLdObject[];

/**
 * Renders one or more JSON-LD structured-data objects inside a
 * <script type="application/ld+json"> tag in the page body.
 */
export function JsonLd({ data }: { data: JsonLdData }) {
  const items = Array.isArray(data) ? data : [data];
  const safeJson = JSON.stringify(items).replace(/</g, "\\u003c");

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson }}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Schema builders                                                     */
/* ------------------------------------------------------------------ */

export interface BreadcrumbEntry {
  name: string;
  /** Absolute URL, e.g. "https://www.steelformengineering.com.au/projects" */
  url: string;
}

/** BreadcrumbList matching the site navigation hierarchy. */
export function breadcrumbSchema(items: BreadcrumbEntry[]): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/** Organization + WebSite emitted once globally from the root layout. */
export function organizationSchema(opts: {
  siteName: string;
  url: string;
  logoUrl?: string;
}): JsonLdObject[] {
  const org: JsonLdObject = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: opts.siteName,
    url: opts.url,
  };

  if (opts.logoUrl) {
    org.logo = opts.logoUrl;
  }

  const website: JsonLdObject = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: opts.siteName,
    url: opts.url,
  };

  return [org, website];
}


export interface BreadcrumbNavItem {
  label: string;
  href: string;
}

/**
 * Fetches global siteUrl once and builds a BreadcrumbList schema
 * directly from existing { label, href } breadcrumb items.
 */
export async function buildBreadcrumbJsonLd(
  items: BreadcrumbNavItem[]
): Promise<JsonLdObject> {
  const settings = await getGlobalSettings().catch(() => undefined);

  return breadcrumbSchema(
    items.map((item) => ({
      name: item.label,
      url: resolveUrl(item.href, settings?.siteUrl),
    }))
  );
}