import { getArticlesForLandingPage } from '@/lib/sanity/queries/articlesQuery'
import { getPageBySlug } from '@/lib/sanity/queries/pagesQuery'
import Link from 'next/link'
import Image from 'next/image'
import { urlFor } from '@/lib/sanity/image'
import * as Types from '@/lib/sanity/types/types'
import Breadcrumb from '@/components/Breadcrumb'
import CallToAction from '@/components/CallToAction'
import WideContainer from '@/components/layout/WideContainer'
import { JsonLd, buildBreadcrumbJsonLd } from '@/components/json-ld'

import { buildSeoWithGlobals } from '@/lib/seo'

// support for articles added since last build & refresh cache at revalidate interval
export const dynamicParams = true
export const revalidate = 86400 // 86400 = 24 hours

// general metadata for the page, inserted by Next.js into the <head> of the page
export async function generateMetadata() {
  const page = await getPageBySlug('articles')
  return buildSeoWithGlobals({
    seoTitle: page?.seo?.title,
    seoDescription: page?.seo?.description,
    titleFallback: page.title,
    descriptionFallback: page.summary,
    // use the company level ogImage
    // ogImage: page?.heroImage?.image ? urlFor(page.heroImage.image).width(1200).height(630).fit('crop').url() : undefined,
    path: `/${page.slug}`,
  })
}

// build static page for all articles published todate.
export default async function ArticlesLandingPage() {
  const page = await getPageBySlug('articles')
  const articles = await getArticlesForLandingPage()
  
  // Define breadcrumb items once and build JSON-LD from them
  const breadcrumbItems = [
    { label: 'Home', href: '/' },
    { label: `${page.title}`, href: `/${page.slug}` },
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
          <h1 className="text-3xl font-bold mb-6 text-white">
            {page.seo.title || page.title}</h1>
          
          {page.summary && (
            <p>{page.summary}</p>
          )}

        </WideContainer>
      </section>
      
      {/* Article Card Gallery */}
      <section className="bg-white text-steelform-secondary py-12">
        {articles && articles.length > 0 ? (
          <WideContainer>
            <h2 className="text-2xl font-bold mb-6">Articles</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {articles.map((article: Types.ArticleType) => (
                <Link 
                  key={article._id} 
                  href={`/articles/${article.slug.current}`}
                  className="block border rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="mb-4">
                    {article.heroImage && article.heroImage.image && (
                      <div className="relative h-48 w-full overflow-hidden rounded-lg">
                        <Image
                          src={urlFor(article.heroImage.image).width(600).height(400).fit('crop').url()}
                          alt={article.heroImage.alt || article.title}
                          fill
                          className="object-cover"
                          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 33vw, 25vw"
                        />
                      </div>
                    )}
                    <div className="p-6">
                      <h3 className="text-xl font-semibold mb-2">
                        {article.title}
                      </h3>
                      {article.publishDate && (
                        <p className="text-xl font-semibold mb-2">
                          Published: {new Date(article.publishDate).toLocaleDateString()}
                        </p>
                      )}
                      {article.summary && (
                        <p className="text-gray-600">
                          {article.summary}
                        </p>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </WideContainer>
        ) : (
          <div>
            <p>No articles found.</p>
          </div>
        )}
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