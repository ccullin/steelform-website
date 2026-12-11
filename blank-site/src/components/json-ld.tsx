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

/** Article schema for article / blog detail pages. */
export function articleSchema(opts: {
  headline: string;
  url: string;
  description?: string;
  datePublished?: string;
  dateModified?: string;
  authorName?: string;
  image?: string;
}): JsonLdObject {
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

/** ContactPage + LocalBusiness schema for the contact page. */
export function contactSchema(opts: {
  url: string;
  organizationName?: string;
  phone?: string;
  email?: string;
  addressText?: string;
}): JsonLdObject[] {
  const contactPage: JsonLdObject = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    url: opts.url,
  };

  const localBusiness: JsonLdObject = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: opts.organizationName ?? "Steelform Engineering",
    url: opts.url,
  };

  const contactPoint: JsonLdObject = {
    "@type": "ContactPoint",
  };
  if (opts.phone) contactPoint.telephone = opts.phone;
  if (opts.email) contactPoint.email = opts.email;
  if (opts.phone || opts.email) {
    localBusiness.contactPoint = contactPoint;
  }

  if (opts.addressText) {
    localBusiness.address = {
      "@type": "PostalAddress",
      streetAddress: opts.addressText,
    };
  }

  return [contactPage, localBusiness];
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