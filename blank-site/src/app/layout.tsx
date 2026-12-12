import type { Metadata } from "next";
import { Geist, Geist_Mono, Roboto_Condensed } from "next/font/google";

import "./globals.css";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { JsonLd, organizationSchema } from "@/components/json-ld";
import { getGlobalSettings } from "@/lib/sanity/queries/globalSettingsQuery";
import { getSolutionNavigation } from "@/lib/sanity/queries/solutionsQuery";
import { childSolutionPath, parentSolutionPath, type ParentSolutionNavLink } from "@/lib/solution-paths";
import { socialImageUrl, urlFor } from "@/lib/sanity/image";
import { buildSeo, DEFAULT_SITE_NAME, resolveSiteOrigin, type GlobalSettingsData } from "@/lib/seo";

import type { GlobalSettingsType } from "@/lib/sanity/types/globalSettingsType";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const desktopNavFont = Roboto_Condensed({
  variable: "--font-desktop-nav",
  subsets: ["latin"],
  weight: "500",
  preload: false,
});

interface GlobalSettings extends GlobalSettingsData {
  logoForLightBackground?: Parameters<typeof urlFor>[0];
}

async function fetchGlobalSettingsSafe(): Promise<GlobalSettings | undefined> {
  try {
    return (await getGlobalSettings()) as GlobalSettings | undefined;
  } catch {
    return undefined;
  }
}

function resolveLogoUrl(logo?: GlobalSettings["logoForLightBackground"]): string | undefined {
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
  const siteName = settings?.businessName?.trim() || titleSuffix || DEFAULT_SITE_NAME;
  const siteUrl = resolveSiteOrigin(settings?.siteUrl);
  const { description, openGraph, twitter } = buildSeo({
    siteName,
    siteUrl,
    titleFallback: titleSuffix || siteName,
    descriptionFallback: settings?.seo?.defaultDescription,
    ogImage: socialImageUrl(settings?.seo?.siteOgImage),
    ogImageAlt: siteName,
    path: "/",
  });

  return {
    metadataBase: new URL(siteUrl),
    title: titleSuffix
      ? { default: titleSuffix, template: `%s | ${titleSuffix}` }
      : siteName,
    description,
    openGraph,
    twitter,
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
  const [globalSettings, parentSolutions] = await Promise.all([
    fetchGlobalSettingsSafe(),
    getSolutionNavigation().catch(() => []),
  ]);
  const solutionLinks: ParentSolutionNavLink[] = parentSolutions.map(({ title, slug, children }) => ({
    label: title,
    href: parentSolutionPath(slug),
    children: children.map((child) => ({
      label: child.title,
      href: childSolutionPath(slug, child.slug),
    })),
  }));
  const siteName =
    globalSettings?.businessName?.trim() ||
    globalSettings?.seo?.titleSuffix?.trim() ||
    DEFAULT_SITE_NAME;
  const siteUrl = resolveSiteOrigin(globalSettings?.siteUrl);
  const logoUrl = resolveLogoUrl(globalSettings?.logoForLightBackground);

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${desktopNavFont.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <JsonLd
          data={organizationSchema({
            siteName,
            url: siteUrl,
            logoUrl,
          })}
        />

        <Header globalSettings={globalSettings as GlobalSettingsType} solutionLinks={solutionLinks} />

        <main className="flex-1">
          {children}
        </main>

        <Footer globalSettings={globalSettings as GlobalSettingsType} solutionLinks={solutionLinks} />
      </body>
    </html>
  );
}