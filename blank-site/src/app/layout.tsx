import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import "./globals.css";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { JsonLd, organizationSchema } from "@/components/json-ld";
import { getGlobalSettings } from "@/lib/sanity/queries/globalSettingsQuery";
import { urlFor } from "@/lib/sanity/image";

import type { GlobalSettingsType } from "@/lib/sanity/types/globalSettingsType";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

interface GlobalSettings {
  businessName?: string | null;
  siteUrl?: string | null;
  logoForLightBackground?: unknown;
  seo?: {
    titleSuffix?: string | null;
    defaultDescription?: string | null;
    defaultOgImage?: unknown;
    siteOgImage?: unknown;
  } | null;
}

async function fetchGlobalSettingsSafe(): Promise<GlobalSettings | undefined> {
  try {
    return (await getGlobalSettings()) as GlobalSettings | undefined;
  } catch {
    return undefined;
  }
}

function resolveSiteOrigin(siteUrl?: string | null): string | undefined {
  const candidate = siteUrl?.trim() || process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!candidate) return undefined;
  try {
    return new URL(candidate).origin;
  } catch {
    return undefined;
  }
}

function resolveMetadataBase(siteUrl?: string | null): URL | undefined {
  const origin = resolveSiteOrigin(siteUrl);
  return origin ? new URL(origin) : undefined;
}

function resolveLogoUrl(logo?: unknown): string | undefined {
  if (!logo) return undefined;
  try {
    return urlFor(logo).auto("format").url() || undefined;
  } catch {
    return undefined;
  }
}

/**
 * Build site-wide metadata defaults from Sanity Global Settings.
 */
async function buildRootMetadata(): Promise<Metadata> {
  const settings = await fetchGlobalSettingsSafe();

  const titleSuffix = settings?.seo?.titleSuffix?.trim() || undefined;
  const description = settings?.seo?.defaultDescription?.trim() || undefined;
  const siteName = settings?.businessName?.trim() || titleSuffix;
  const metadataBase = resolveMetadataBase(settings?.siteUrl);
  const ogImageSource = settings?.seo?.siteOgImage ?? settings?.seo?.defaultOgImage;

  let ogImage: { url: string; width: number; height: number } | undefined;
  if (ogImageSource) {
    try {
      const url = urlFor(ogImageSource)
        .width(1200)
        .height(630)
        .fit("crop")
        .auto("format")
        .url();
      if (url) {
        ogImage = { url, width: 1200, height: 630 };
      }
    } catch {
      ogImage = undefined;
    }
  }

  return {
    ...(metadataBase ? { metadataBase } : {}),
    ...(titleSuffix
      ? {
          title: {
            default: titleSuffix,
            template: `%s | ${titleSuffix}`,
          },
        }
      : {}),
    ...(description ? { description } : {}),
    openGraph: {
      type: "website",
      ...(siteName ? { siteName } : {}),
      ...(titleSuffix ? { title: titleSuffix } : {}),
      ...(description ? { description } : {}),
      ...(ogImage ? { images: [ogImage] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      ...(titleSuffix ? { title: titleSuffix } : {}),
      ...(description ? { description } : {}),
      ...(ogImage ? { images: [ogImage] } : {}),
    },
  };
}

export async function generateMetadata(): Promise<Metadata> {
  return buildRootMetadata();
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const globalSettings = await fetchGlobalSettingsSafe();
  const siteName =
    globalSettings?.businessName?.trim() ||
    globalSettings?.seo?.titleSuffix?.trim() ||
    "Steelform Engineering";
  const siteUrl =
    resolveSiteOrigin(globalSettings?.siteUrl) ||
    "https://www.steelformengineering.com.au";
  const logoUrl = resolveLogoUrl(globalSettings?.logoForLightBackground);

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <JsonLd
          data={organizationSchema({
            siteName,
            url: siteUrl,
            logoUrl,
          })}
        />

        <Header globalSettings={globalSettings as GlobalSettingsType} />

        <main className="flex-1">
          {children}
        </main>

        <Footer globalSettings={globalSettings as GlobalSettingsType} />
      </body>
    </html>
  );
}