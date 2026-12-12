import { getPageBySlug } from '@/lib/sanity/queries/pagesQuery'
import { buildSeoWithGlobals } from '@/lib/seo'
import Image from 'next/image'
import { urlFor } from '@/lib/sanity/image'
import * as Types from '@/lib/sanity/types/types'
import { notFound } from 'next/navigation'
import Breadcrumb from '@/components/Breadcrumb'
import CallToAction from '@/components/CallToAction'
import WideContainer from '@/components/layout/WideContainer'
import ContentContainer from '@/components/layout/ContentContainer'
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

      {/* Hero Section */}
      <section className="bg-steelform-primary text-steelform-light text-center py-2">
        <WideContainer>
          <h1 className="text-3xl font-bold mb-6 text-white">{page.title}</h1>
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
          {page.summary && (
            <p className="text-xl text-slate-200 max-w-3xl mx-auto text-center">{page.summary}</p>
          )}
        </WideContainer>
      </section>

      {/* Main Content Section */}
      {page.mainContent && page.mainContent.length > 0 && (
        <section className="bg-white text-steelform-secondary py-12">
          <ContentContainer>
            <div className="prose max-w-none">
              {page.mainContent.map((block: Types.PortableTextBlockType) => (
                <div key={block._key}>
                  {block._type === 'block' && block.children?.map((child: Types.PortableTextChildType) => (
                    <p key={child.text} className="mb-4">{child.text}</p>
                  ))}
                  {block._type === 'image' && block.image?.asset?._ref && (
                    <div className="my-8">
                      <Image
                        src={urlFor(block.image).url()}
                        alt={page.title}
                        className="w-full h-auto rounded-lg"
                        width={800}
                        height={450}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </ContentContainer>
        </section>
      )}

      {/* Call To Action Section */}
      <section className="bg-steelform-light text-steelform-secondary py-4">
        <WideContainer>
          <div className="text-center text-steelform-secondary">
            <CallToAction variant="why-steelform" />
          </div>
        </WideContainer>
      </section>

    </>
  )
}