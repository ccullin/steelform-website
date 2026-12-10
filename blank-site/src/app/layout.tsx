import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import "./globals.css";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getGlobalSettings } from "@/lib/sanity/queries/globalSettingsQuery";
import { urlFor } from "@/lib/sanity/image";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Hardcoded fallbacks used when the Sanity global settings (or a specific SEO
// field) are not yet populated. These keep every page fully described even on
// a fresh/empty CMS, and can be overridden in Studio under Global Settings → SEO Defaults.
const DEFAULTS = {
  titleSuffix: "SteelForm Engineering",
  description:
    "Steel fabrication, repairs and engineering solutions for mining, quarrying and industrial clients across Australia.",
  ogImage: "/branding/steelform-brand.jpg",
};

/**
 * Build the site-wide metadata defaults from Sanity global settings.
 * Returns a `Metadata` object with a title template (so child pages can supply
 * just their own title), plus default description, Open Graph and Twitter tags.
 */
async function buildRootMetadata(): Promise<Metadata> {
  const settings = await getGlobalSettings();

  const titleSuffix =
    settings?.seo?.titleSuffix || DEFAULTS.titleSuffix;
  const description =
    settings?.seo?.defaultDescription || DEFAULTS.description;

  // Prefer the CMS-configured OG image, falling back to a static brand asset.
  let ogImage: { url: string; width?: number; height?: number } | undefined;
  if (settings?.seo?.defaultOgImage) {
    ogImage = {
      url: urlFor(settings.seo.defaultOgImage)
        .width(1200)
        .height(630)
        .fit("crop")
        .auto("format")
        .url(),
      width: 1200,
      height: 630,
    };
  } else {
    ogImage = { url: DEFAULTS.ogImage, width: 1200, height: 630 };
  }

  const siteName = settings?.businessName || titleSuffix;

  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.steelformengineering.com.au"),
    // `%s` is replaced by each page's own title. Pages that don't set a title
    // fall back to the suffix alone (the homepage).
    title: {
      default: titleSuffix,
      template: `%s | ${titleSuffix}`,
    },
    description,
    openGraph: {
      type: "website",
      siteName,
      title: titleSuffix,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: titleSuffix,
      description,
      images: ogImage ? [ogImage] : undefined,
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
  const globalSettings = await getGlobalSettings();

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Header globalSettings={globalSettings} />

        <main className="flex-1">
          {children}
        </main>
        <Footer globalSettings={globalSettings} />
      </body>
    </html>
  );
}