import { createImageUrlBuilder, type SanityImageSource } from '@sanity/image-url'

const builder = createImageUrlBuilder({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET!,
})

export const urlFor = (source: SanityImageSource) => builder.image(source)

/** Social crawlers need a raster preview, including when the source is SVG. */
export function socialImageUrl(source?: SanityImageSource | null) {
  if (!source) return undefined
  try {
    return urlFor(source).width(1200).height(630).fit('crop').format('jpg').url()
  } catch {
    return undefined
  }
}

/**
 * Square thumbnail URL for gallery grids. Uses the stored hotspot/crop so
 * portrait and landscape sources both produce consistent square thumbnails.
 */
export const thumbnailUrl = (source: SanityImageSource, width = 600) =>
  urlFor(source).width(width).height(width).fit('crop').auto('format').url()

/**
 * Full-size URL capped at maxWidth (default 1920px wide). Scales down
 * proportionally and never upscales beyond the source, so portrait images
 * keep their aspect ratio. The Sanity CDN serves an optimised format, so
 * render these with next/image `unoptimized` to avoid double processing.
 */
export const fullUrl = (source: SanityImageSource, maxWidth = 1920) =>
  urlFor(source).width(maxWidth).fit('max').auto('format').url()