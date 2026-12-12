import {
  getParentSolutionSlugs,
  getParentSolutionBySlug,
  getChildSolutions,
  getRelatedArticlesBySolutionId
} from '@/lib/sanity/queries/solutionsQuery'

import { buildSeoWithGlobals } from '@/lib/seo'
import { childSolutionPath, parentSolutionPath } from '@/lib/solution-paths'
import { JsonLd, buildBreadcrumbJsonLd } from '@/components/json-ld'
import { buildParentSolutionJsonLd } from '@/components/json-ld/solutions'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import { socialImageUrl, urlFor } from '@/lib/sanity/image'
import Link from 'next/link'
import Breadcrumb from '@/components/Breadcrumb'
import CallToAction from '@/components/CallToAction'
import type { ArticleType } from '@/lib/sanity/types/types'
import WideContainer from '@/components/layout/WideContainer'

// Allow new parent solutions to render between builds.
export const dynamicParams = true
export const revalidate = 86400 // 24 hours

export async function generateStaticParams() {
  const parentSolutions = await getParentSolutionSlugs()
  return parentSolutions.map((parent) => ({
    parentSlug: parent.slug.current,
  }))
}

type ParentPageProps = { params: Promise<{ parentSlug: string }> }

export async function generateMetadata({ params }: ParentPageProps) {
  const { parentSlug } = await params
  const page = await getParentSolutionBySlug(parentSlug)
  if (!page) notFound()

  return buildSeoWithGlobals({
    seoTitle: page?.seo?.title,
    seoDescription: page?.seo?.description,
    titleFallback: page.title,
    descriptionFallback: page.summary,
    // use the company level ogImage
    // ogImage: page?.heroImage?.image ? urlFor(page.heroImage.image).width(1200).height(630).fit('crop').url() : undefined,
    path: parentSolutionPath(parentSlug),
  })
}

export default async function ParentSolutionPage({ params }: ParentPageProps) {
  const { parentSlug } = await params
  const parentSolution = await getParentSolutionBySlug(parentSlug)
  if (!parentSolution) notFound()

  const [childSolutions, relatedArticles] = await Promise.all([
    getChildSolutions(parentSolution._id),
    getRelatedArticlesBySolutionId(parentSolution._id),
  ])

  const solutionImageUrl = socialImageUrl(parentSolution.heroImage?.image)

  const parentSolutionJsonLd = await buildParentSolutionJsonLd({
     parentSlug,
     name: parentSolution.title,
     description: parentSolution.seo?.description || parentSolution.summary,
     image: solutionImageUrl,
  })


  // Define breadcrumb items once and build JSON-LD from them
  const breadcrumbItems = [
    { label: 'Home', href: '/' },
    { label: parentSolution.title, href: parentSolutionPath(parentSlug) },
  ]
  const breadcrumbJsonLd = await buildBreadcrumbJsonLd(breadcrumbItems)

  return (
    <>
      <JsonLd data={[breadcrumbJsonLd, parentSolutionJsonLd]} />

    {/* Breadcrumb */}
    <section className="bg-steelform-primary text-white text-center py-1">
      <WideContainer>
        <Breadcrumb items={breadcrumbItems} />
      </WideContainer>
    </section>

      {/* Hero Section */}
      <section className="bg-steelform-primary text-steelform-light text-center py-2">
        <WideContainer>
          {parentSolution.heroImage && (
            <div className="mb-8">
              <Image
                src={urlFor(parentSolution.heroImage.image).width(1600).height(800).fit('crop').url()}
                alt={parentSolution.heroImage.alt || ''}
                className="w-full h-[400px] md:h-[500px] object-cover rounded-lg"
                width={1600}
                height={800}
              />
            </div>
          )}
          <h1 className="text-3xl font-bold mb-6">{parentSolution.seo?.title || parentSolution.title}</h1>
          {parentSolution.summary && (
            <p className="text-xl text-gray-600 mb-8">{parentSolution.summary}</p>
          )}
        </WideContainer>
      </section>

      {/* Main Content Section */}
      {/* <section className="bg-white text-steelform-secondary">
        <WideContainer>
          {parentSolution.mainContent && (
            <div className="prose max-w-none">
              {parentSolution.mainContent.map((block: Types.PortableTextBlockType) => (
                <div key={block._key}>
                  {block._type === 'block' && block.children?.map((child) => (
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
          )}
        </WideContainer>
      </section> */}

      {/* Solution Cards Section */}
      <section className="bg-white text-steelform-secondary py-12">
        {childSolutions && childSolutions.length > 0 && (
          <WideContainer>
            <h2 className="text-2xl font-bold mb-6">Products</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {childSolutions.map((solution) => (
                <Link
                  key={solution._id}
                  href={childSolutionPath(parentSlug, solution.slug.current)}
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

      {/* Related Projects Section */}
      {/* Projects can related to invidual solutions such as a mud-bucket, but nmot a cattegory such as Mud_Buckets */}

      {/* Related Articles Section */}
      <section className="bg-white text-steelform-secondary py-12">
        {relatedArticles && relatedArticles.length > 0 && (
          <WideContainer>
            <h2 className="text-2xl font-bold mb-6">Related Articles</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {relatedArticles.map((article: ArticleType) => (
                <Link
                  key={article._id}
                  href={`/articles/${article.slug.current}`}
                  className="block border rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  {article.heroImage && (
                    <div className="mb-4 relative h-48 w-full overflow-hidden rounded-lg">
                      <Image
                        src={urlFor(article.heroImage.image).width(600).height(400).fit('crop').url()}
                        alt={article.heroImage.alt || article.title}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, (max-width: 1280px) 33vw, 25vw"
                      />
                    </div>
                  )}
                  <h3 className="text-xl font-semibold mb-2">{article.title}</h3>
                  {article.summary && (
                    <p className="text-gray-600">{article.summary}</p>
                  )}
                </Link>
              ))}
            </div>
          </WideContainer>
        )}
      </section>

      {/* Call-to-Action Section */}
      <section className="bg-steelform-light text-steelform-secondary py-4">
        <WideContainer>
          <div className="text-center text-steelform-secondary">
            <CallToAction variant="solution" />
          </div>
        </WideContainer>
      </section>
    </>
  )
}