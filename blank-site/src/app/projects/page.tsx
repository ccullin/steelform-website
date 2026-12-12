import { getProjectsForLandingPage } from '@/lib/sanity/queries/projectsQuery'
import Image from 'next/image'
import { urlFor } from '@/lib/sanity/image'
import CallToAction from '@/components/CallToAction'
import * as Types from '@/lib/sanity/types/types'
import Link from 'next/link'
import Breadcrumb from '@/components/Breadcrumb'
import WideContainer from '@/components/layout/WideContainer'
import { getPageBySlug } from '@/lib/sanity/queries/pagesQuery'
import { buildSeoWithGlobals } from '@/lib/seo'
import { buildBreadcrumbJsonLd, JsonLd } from '@/components/json-ld'

// support for projects added since last build & refresh cache at revalidate interval
export const dynamicParams = true
export const revalidate = 86400 // 86400 = 24 hours

export async function generateMetadata() {
  const page = await getPageBySlug('projects')
  return buildSeoWithGlobals({
    seoTitle: page?.seo?.title,
    seoDescription: page?.seo?.description,
    titleFallback: page.title,
    descriptionFallback: page.summary,
    // use the company level ogImage
    // ogImage: page?.heroImage?.image ? urlFor(page.heroImage.image).width(1200).height(630).fit('crop').url() : undefined,
    path: `/${page.current}`,
  })
}

// build static page for all projects published todate.
export default async function ProjectsLandingPage() {
  const page = await getPageBySlug('projects')
  const projects = await getProjectsForLandingPage()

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
          <h1 className="text-3xl font-bold mb-6 text-white">
            {page.seo?.title || page.title}
          </h1>
          {page.summary && (
            <p>{page.summary} || {page.seo.description}</p>
          )}

        </WideContainer>
      </section>


      {/* Project Card Gallery */}
      <section className="bg-white text-steelform-secondary py-12">
        {projects && projects.length > 0 && (
          <WideContainer>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {projects.map((project: Types.ProjectType) => (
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
                  <h2 className="text-xl font-semibold mb-2">{project.title}</h2>
                  
                  {/* Publish Date */}
                  {project.publishDate && (
                    <p className="text-sm text-gray-500 mb-3">
                      Published: {new Date(project.publishDate).toLocaleDateString()}
                    </p>
                  )}
                  
                  {/* Summary */}
                  {project.summary && (
                    <p className="text-gray-600">{project.summary}</p>
                  )}
                </Link>
              ))}
            </div>
          </WideContainer>
        )}
      </section>

      {/* Call To Action Section */}
      <section className="bg-steelform-light text-steelform-secondary py-4">
        <WideContainer>
          <div className="text-center text-steelform-secondary">
            <CallToAction variant="project" />
          </div>
        </WideContainer>
      </section>
      
    </>
  )
}