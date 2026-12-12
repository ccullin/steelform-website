import { getGlobalSettings } from "@/lib/sanity/queries/globalSettingsQuery";
import { DEFAULT_SITE_NAME, resolveSiteOrigin, resolveUrl } from "@/lib/seo";
import type { JsonLdObject } from "@/components/json-ld";

export interface ContactSchemaInput {
  url: string;
  organizationName?: string;
  phone?: string;
  email?: string;
  addressText?: string;
}

export interface BuildContactJsonLdInput {
  slug?: string;
  organizationName?: string;
  phone?: string;
  email?: string;
  addressText?: string;
}

/** ContactPage + LocalBusiness schema for the contact page. */
export function contactSchema(opts: ContactSchemaInput): JsonLdObject[] {
  const contactPage: JsonLdObject = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    url: opts.url,
  };

  const localBusiness: JsonLdObject = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: opts.organizationName ?? DEFAULT_SITE_NAME,
    url: resolveSiteOrigin(opts.url),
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

/**
 * Resolves global contact settings and builds ContactPage + LocalBusiness
 * JSON-LD objects for the contact page.
 */
export async function buildContactJsonLd(
  input: BuildContactJsonLdInput = {}
): Promise<JsonLdObject[]> {
  const settings = await getGlobalSettings().catch(() => undefined);
  const normalizedSlug = (input.slug || "contact-us")
    .replace(/^\/+/, "")
    .replace(/\/+$/, "");

  const resolvedUrl = resolveUrl(
    `/${normalizedSlug || "contact-us"}`,
    settings?.siteUrl
  );

  return contactSchema({
    url: resolvedUrl,
    organizationName: input.organizationName || settings?.businessName,
    phone: input.phone || settings?.phoneNumber,
    email: input.email || settings?.emailAddress,
    addressText: input.addressText || settings?.businessAddress,
  });
}