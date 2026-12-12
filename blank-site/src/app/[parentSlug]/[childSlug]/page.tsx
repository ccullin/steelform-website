import {
  getChildSolutionWithParent,
  getRelatedProjectsBySolutionId,
  getRelatedArticlesBySolutionId,
  getAllChildSolutionsWithParent,
} from '@/lib/sanity/queries/solutionsQuery'

import { buildSeoWithGlobals } from '@/lib/seo'
import { childSolutionPath, parentSolutionPath } from '@/lib/solution-paths'
import { JsonLd, buildBreadcrumbJsonLd } from '@/components/json-ld'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import { urlFor } from '@/lib/sanity/image'
import Link from 'next/link'
import * as Types from '@/lib/sanity/types/types'
import Breadcrumb from '@/components/Breadcrumb'
import CallToAction from '@/components/CallToAction'
import WideContainer from '@/components/layout/WideContainer'
import { buildChildSolutionJsonLd } from '@/components/json-ld/solutions'

// Allow new child solutions to render between builds.
export const dynamicParams = true
export const revalidate = 86400 // 24 hours

export async function generateStaticParams() {
  const childSolutions = await getAllChildSolutionsWithParent()

  return childSolutions.map((child) => ({
    parentSlug: child.parent.slug.current,
    childSlug: child.slug.current,
  }))
}

type ChildPageProps = { params: Promise<{ parentSlug: string; childSlug: string }> }

export async function generateMetadata({ params }: ChildPageProps) {
  const { parentSlug, childSlug } = await params
  const page = await getChildSolutionWithParent(parentSlug, childSlug)
  if (!page) notFound()

  return buildSeoWithGlobals({
    seoTitle: page.seo?.title,
    seoDescription: page.seo?.description,
    titleFallback: page.title,
    descriptionFallback: page.summary,
    ogImage: page.heroImage?.image ? urlFor(page.heroImage.image).width(1200).height(630).fit('crop').url() : undefined,
    path: childSolutionPath(parentSlug, childSlug),
  })
}

export default async function ChildSolutionPage({ params }: ChildPageProps) {
  const { parentSlug, childSlug } = await params

  // Fetch the child solution with its parent
  const childSolution = await getChildSolutionWithParent(parentSlug, childSlug)
  if (!childSolution) notFound()
  const { parent } = childSolution

  const [relatedProjects, relatedArticles] = await Promise.all([
    getRelatedProjectsBySolutionId(childSolution._id),
    getRelatedArticlesBySolutionId(childSolution._id),
  ])

  // Child Solution schema
  const solutionImageUrl = childSolution.heroImage?.image
    ? urlFor(childSolution.heroImage.image).width(1200).height(630).fit('crop').url()
    : undefined

  const childSolutionJsonLd = await buildChildSolutionJsonLd({
     parentSlug,
     childSlug,
     name: childSolution.title,
     description: childSolution.seo?.description || childSolution.summary,
     image: solutionImageUrl,
     categoryName: parent.title,
  })

  // Define breadcrumb items once and build JSON-LD from them
  const breadcrumbItems = [
    { label: 'Home', href: '/' },
    { label: parent.title, href: parentSolutionPath(parentSlug) },
    { label: childSolution.title, href: childSolutionPath(parentSlug, childSlug) },
  ]
  const breadcrumbJsonLd = await buildBreadcrumbJsonLd(breadcrumbItems)

  return (
    <>
      {/* page schema */}
      <JsonLd data={[breadcrumbJsonLd, childSolutionJsonLd]} />

      {/* Breadcrumb */}
      <section className="bg-steelform-primary text-white text-center py-1">
        <WideContainer>
          <Breadcrumb items={breadcrumbItems} />
        </WideContainer>
      </section>

      {/* Hero Section */}
      <section className="bg-steelform-primary text-steelform-light text-center py-2">
        <WideContainer>
          {childSolution.heroImage && (
            <div className="mb-8">
              <Image
                src={urlFor(childSolution.heroImage.image).width(1600).height(800).fit('crop').url()}
                alt={childSolution.heroImage.alt || ''}
                className="w-full h-[400px] md:h-[500px] object-cover rounded-lg"
                width={1600}
                height={800}
              />
            </div>
          )}
          <h1 className="text-3xl font-bold mb-6">{childSolution.seo?.title || childSolution.title}</h1>
          {childSolution.summary && (
            <p className="text-xl text-gray-600 mb-8">{childSolution.summary}</p>
          )}
        </WideContainer>
      </section>

      {/* Main Content Section */}
      {/* <section className="bg-steelform-primary text-steelform-light text-center py-2">
        <WideContainer>
          {childSolution.mainContent && (
            <div className="prose max-w-none">
              {childSolution.mainContent.map((block: Types.PortableTextBlockType) => (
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

      {/* Related Projects Section */}
      <section className="bg-white text-steelform-secondary py-12">
        {relatedProjects && relatedProjects.length > 0 && (
          <WideContainer>
            <h2 className="text-2xl font-bold mb-6">Related Projects</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedProjects.map((project: Types.ProjectType) => (
                <Link
                  key={project._id}
                  href={`/projects/${project.slug.current}`}
                  className="block border rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  {project.heroImage && (
                    <div className="mb-4 relative h-48 w-full overflow-hidden rounded-lg">
                      <Image
                        src={urlFor(project.heroImage.image).width(600).height(400).fit('crop').url()}
                        alt={project.heroImage.alt || project.title}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, (max-width: 1280px) 33vw, 25vw"
                      />
                    </div>
                  )}
                  <h3 className="text-xl font-semibold mb-2">{project.title}</h3>
                  {project.summary && (
                    <p className="text-gray-600">{project.summary}</p>
                  )}
                </Link>
              ))}
            </div>
          </WideContainer>
        )}
      </section>

      {/* Related Articles Section */}
      <section className="bg-white text-steelform-secondary py-12">
        {relatedArticles && relatedArticles.length > 0 && (
          <WideContainer>
            <h2 className="text-2xl font-bold mb-6">Related Articles</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedArticles.map((article: Types.ArticleType) => (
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