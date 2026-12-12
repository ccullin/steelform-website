import { getArticleBySlug, getArticleSlugs } from '@/lib/sanity/queries/articlesQuery'
import Image from 'next/image'
import { urlFor } from '@/lib/sanity/image'
import * as Types from '@/lib/sanity/types/types'
import { notFound } from 'next/navigation'
import Breadcrumb from '@/components/Breadcrumb'
import CallToAction from '@/components/CallToAction'
import ContentContainer from '@/components/layout/ContentContainer'
import WideContainer from '@/components/layout/WideContainer'
import { buildSeoWithGlobals } from '@/lib/seo'
import { buildBreadcrumbJsonLd, JsonLd } from '@/components/json-ld'
import { buildArticleJsonLd } from '@/components/json-ld/article'

// support for articles added since last build & refresh cache at revalidate interval
export const dynamicParams = true
export const revalidate = 86400 // 86400 = 24 hours

// build static page for all articles published todate.
export async function generateStaticParams() {
  const slugs = await getArticleSlugs()
  
  return slugs.map((article: {slug: string}) => ({
    slug: article.slug  }))
}

// generate metadata for the page, inserted by Next.js into the <head> of the page
export async function generateMetadata({ params }
  : { params: Promise<{ slug: string }> }) {
  
  const resolvedParams = await params;
  const articleSlug = resolvedParams.slug;
  const page = await getArticleBySlug(articleSlug)

  return buildSeoWithGlobals({
    seoTitle: page?.seo?.title,
    seoDescription: page?.seo?.description,
    titleFallback: page.title,
    descriptionFallback: page.summary,
    ogImage: page?.heroImage?.image ? urlFor(page.heroImage.image).width(1200).height(630).fit('crop').url() : undefined,
    path: '/articles/' + articleSlug,
  })
}


export default async function ArticlePage({
  params
}:{
    params: Promise<{
      slug: string
    }>
  }) {
  const resolvedParams = await params;
  const articleSlug = resolvedParams.slug;
  
  // Fetch the article by slug
  const article = await getArticleBySlug(articleSlug)

  if (!article) {
    return notFound()
  }

  // Article schema (omitting datePublished for evergreen shelf life)
  const articleImageUrl = article.heroImage?.image
    ? urlFor(article.heroImage.image).width(1200).height(630).fit('crop').url()
    : undefined

  const articleJsonLd = await buildArticleJsonLd({
    slug: article.slug.current,
    headline: article.title,
    description: article.seo?.description || article.summary,
    image: articleImageUrl,
  })

  // Define breadcrumb items once and build JSON-LD from them
  const breadcrumbItems = [
    { label: 'Home', href: '/' },
    { label: 'Articles', href: '/articles' },
    { label: `${article.title}`, href: `/articles/${article.slug.current}` },
  ]
  const breadcrumbJsonLd = await buildBreadcrumbJsonLd(breadcrumbItems)

  return (
  <>
    {/* page schema */}
    <JsonLd data={[breadcrumbJsonLd, articleJsonLd]} />

    {/* Breadcrumb */}
    <section className="bg-steelform-primary text-white text-center py-1">
      <WideContainer>
        <Breadcrumb items={breadcrumbItems} />
      </WideContainer>
    </section>
        

      {/* Hero Section */}
      <section className="bg-steelform-primary text-steelform-light text-center py-2">
        <WideContainer>
          <h1 className="text-3xl font-bold mb-6 text-white">{article.title}</h1>
          {article.heroImage && (
            <div className="mb-8">
              <Image
                src={urlFor(article.heroImage.image).width(1600).height(800).fit('crop').url()}
                alt={article.heroImage.alt || ''}
                className="w-full h-[400px] md:h-[500px] object-cover rounded-lg"
                width={1600}
                height={800}
              />
            </div>
          )}
        </WideContainer>
      </section>

      {/* Artcile Main Content */}
      <section className="bg-white text-steelform-secondary py-6">
        <ContentContainer>
          {article.mainContent && (
            <div className="prose max-w-none">
              {article.mainContent.map((block: Types.PortableTextBlockType) => (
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
          )}
        </ContentContainer>
      </section>

      {/* Call To Action Section */}
      <section className="bg-steelform-light text-steelform-secondary py-4">
        <WideContainer>
          <div className="text-center text-steelform-secondary">
            <CallToAction variant="article" />
          </div>
        </WideContainer>
      </section>

    </>
  )
}