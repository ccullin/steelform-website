import { getPageBySlug } from '@/lib/sanity/queries/pagesQuery'
import { getParentSolutions } from '@/lib/sanity/queries/solutionsQuery'
import { buildSeoWithGlobals } from '@/lib/seo'
import { JsonLd, buildBreadcrumbJsonLd } from '@/components/json-ld'
import Image from 'next/image'
import { urlFor } from '@/lib/sanity/image'
import Link from 'next/link'
import Breadcrumb from '@/components/Breadcrumb'
import CallToAction from '@/components/CallToAction'
import * as Types from '@/lib/sanity/types/types'
import WideContainer from '@/components/layout/WideContainer'


// general metadata for the page, inserted by Next.js into the <head> of the page
export async function generateMetadata() {
  const page = await getPageBySlug('solutions')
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

export default async function SolutionsLandingPage() {
  // Fetch the solutions landing page content
  const page = await getPageBySlug('solutions')
  
  // If no page found, we could throw notFound or handle gracefully
  if (!page) {
    return (
      <WideContainer>
        <h1 className="text-3xl font-bold mb-6">Solutions</h1>
        <p>Page content not found.</p>
      </WideContainer>
    )
  }

  // Fetch parent solutions for the cards
  const parentSolutions = await getParentSolutions()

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

    {/* Hero Image Section */}
    <section className="bg-steelform-primary text-steelform-light text-center py-2">
      <WideContainer> 
        {/* {page.heroImage && (
          <div className="mb-8">
            <Image
              src={urlFor(page.heroImage.image).url()}
              alt={page.heroImage.alt || ''}
              className="w-full h-auto rounded-lg"
              width={800}
              height={450}
            />
          </div>
        )}  */}
       
        <h1 className="text-3xl font-bold mb-6 text-white">
          {page.title}</h1>
 
        {page.summary && (
            <p>{page.summary}</p>    
        )}
          
        {/* {page.mainContent && (
          <div className="prose max-w-none ">
            {page.mainContent.map((block: Types.PortableTextBlockType) => (
              <div key={block._key}>
                {block._type === 'block' && block.children?.map((child: Types.PortableTextChildType) => (
                  <p key={child.text}>{child.text}</p>
                ))}
                {block._type === 'image' && block.image?.asset?._ref && (
                  <div className="my-4">
                    <Image
                      src={urlFor(block.image).url()}
                      alt=""
                      className="w-full h-auto rounded-lg"
                      width={800}
                      height={450}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        )} */}
      </WideContainer>
    </section>

    {/* Parent Solutions Cards Section */ }
    <section className="bg-white text-steelform-secondary py-12">
      {parentSolutions && parentSolutions.length > 0 && (
        <WideContainer>
          <h2 className="text-2xl font-bold mb-6">Solutions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {parentSolutions.map((solution: Types.SolutionType) => (
              <Link 
                key={solution._id} 
                href={`/solutions/${solution.slug.current}`}
                className="block border rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                {solution.heroImage && (
                  <div className="mb-4 relative h-48 w-full overflow-hidden rounded-lg">
                    <Image
                      src={urlFor(solution.heroImage.image).width(600).height(400).fit('crop').url()}
                      alt={solution.heroImage.alt || solution.title}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, (max-width: 1280px) 33vw, 25vw"
                    />
                  </div>
                )}
                <h3 className="text-xl font-semibold mb-2">{solution.title}</h3>
                {solution.summary && (
                  <p>{solution.summary}</p>
                )}
              </Link>
            ))}
          </div>
        </WideContainer>
      )}
    </section>


    {/* Call-to-Action Section */}
    <section className="bg-steelform-light py-4">
      <WideContainer>
        <div className="text-center text-steelform-secondary">
          <CallToAction variant="solution-landing" />     
        </div>
      </WideContainer>
    </section>
  </>  
  )
}