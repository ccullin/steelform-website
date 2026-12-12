import { getPageBySlug } from '@/lib/sanity/queries/pagesQuery'
import { buildSeoWithGlobals } from '@/lib/seo'
import Image from 'next/image'
import { urlFor } from '@/lib/sanity/image'
import * as Types from '@/lib/sanity/types/types'
import { notFound } from 'next/navigation'
import Breadcrumb from '@/components/Breadcrumb'
import CallToAction from '@/components/CallToAction'
import WideContainer from '@/components/layout/WideContainer'
import { buildBreadcrumbJsonLd, JsonLd } from '@/components/json-ld'

// general metadata for the page, inserted by Next.js into the <head> of the page
export async function generateMetadata() {
  const page = await getPageBySlug('why-steelform')
  return buildSeoWithGlobals({
    seoTitle: page?.seo?.title,
    seoDescription: page?.seo?.description,
    titleFallback: page.title,
    descriptionFallback: page.summary,
    // use the company level ogImage
    // ogImage: page?.heroImage?.image ? urlFor(page.heroImage.image).width(1200).height(630).fit('crop').url() : undefined,
    path: `/${page.slug.current}`,
  })
}

export default async function WhySteelformPage() {
  // Fetch the page by slug
  const page = await getPageBySlug('why-steelform')

  // If no page found, throw notFound to show 404 page
  if (!page) {
    return notFound()
  }

  // Define breadcrumb items once and build JSON-LD from them
  const breadcrumbItems = [
    { label: 'Home', href: '/' },
    { label: `${page.title}`, href: `/${page.slug.current}` },
  ]
  const breadcrumbJsonLd = await buildBreadcrumbJsonLd(breadcrumbItems)

  return (
  <>
    {/* Breadcrumb */}
    <JsonLd data={breadcrumbJsonLd} /> {/* breadcrumb for search engines */} 
    <section className="bg-steelform-primary text-white text-center py-1">
      <WideContainer>
        <Breadcrumb items={breadcrumbItems} />
      </WideContainer>
    </section>

      {/* Hero Image */}
      {page.heroImage && (
        <div className="mb-8">
          <Image
            src={urlFor(page.heroImage.image).width(1600).height(800).fit('crop').url()}
            alt={page.heroImage.alt || page.title}
            className="w-full h-[400px] md:h-[500px] object-cover rounded-lg"
            width={1600}
            height={800}
          />
        </div>
      )}

      {/* Title */}
      <h1 className="text-3xl font-bold mb-6">{page.title}</h1>

      {/* Summary */}
      {page.summary && (
        <p className="text-xl text-gray-600 mb-8">{page.summary}</p>
      )}

      {/* Main Content */}
      {page.mainContent && page.mainContent.length > 0 && (
        <div className="prose prose-lg max-w-none mb-12">
          {page.mainContent.map((block: Types.PortableTextBlockType, index: number) => {
            if (block._type === 'image') {
              return (
                <div key={index} className="my-8">
                  <Image
                    src={urlFor(block.image?.asset?._ref || '').url()}
                    alt={page.alt.text}
                    className="w-full h-auto rounded-lg"
                    width={800}
                    height={450}
                  />
                </div>
              )
            }
            
            // For block content
            return (
              <p key={index} className="mb-4">
                {block.children?.map((child: Types.PortableTextChildType, childIndex: number) => (
                  <span key={childIndex}>{child.text}</span>
                ))}
              </p>
            )
          })}
        </div>
      )}

      {/* Call To Action */}
      <CallToAction variant="why-steelform" />

    </>
  )
}