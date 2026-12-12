import { getPageBySlug } from '@/lib/sanity/queries/pagesQuery'
import { getParentSolutions } from '@/lib/sanity/queries/solutionsQuery'
import { getProjectsForLandingPage } from '@/lib/sanity/queries/projectsQuery'
import Image from 'next/image'
import { urlFor } from '@/lib/sanity/image'
import * as Types from '@/lib/sanity/types/types'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { buildSeoWithGlobals } from '@/lib/seo'
import { buildBreadcrumbJsonLd, JsonLd } from '@/components/json-ld'
import WideContainer from '@/components/layout/WideContainer'

// general metadata for the page, inserted by Next.js into the <head> of the page
export async function generateMetadata() {
  const page = await getPageBySlug('home')
  return buildSeoWithGlobals({
    seoTitle: page?.seo?.title,
    seoDescription: page?.seo?.description,
    titleFallback: page.title,
    descriptionFallback: page.summary,
    // ogImage: not needed for homepage as it will use the default ogImage from global settings
    path: '/',
    skipTemplateOnFallback: true,
  })
}

export default async function HomePage() {
  // Fetch homepage content
  const page = await getPageBySlug('home')
  const whySteelform = await getPageBySlug('why-steelform')
  
  // If no home page found, throw notFound to show 404 page
  if (!page) {
    return notFound()
  }

  // Fetch featured solutions and projects
  const featuredSolutions = await getParentSolutions()
  const featuredProjects = await getProjectsForLandingPage()
  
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
    {/* <section className="bg-steelform-primary text-white text-center py-1">
      <WideContainer>
        <Breadcrumb items={breadcrumbItems} />
      </WideContainer>
    </section> */}

      
      {/* Hero Section */}
      <section className="bg-steelform-primary text-steelform-light text-center py-2">
        <WideContainer>
          {page.heroImage && (
            <div className="mb-8">
              <Image
                src={urlFor(page.heroImage.image).width(1600).height(800).fit('crop').url()}
                alt={page.heroImage.alt || page.title}
                className="w-full h-[400px] md:h-[500px] object-cover rounded-lg"
                width={1600}
                height={800}
              />
              <h1 className="text-4xl md:text-5xl font-bold mb-6 text-center text-white">{page.title}</h1>
              <p className="text-xl text-slate-200 max-w-3xl mx-auto text-center">
                {whySteelform.summary}
              </p>
            </div>
          )}
        </WideContainer>
      </section>

      
      {/* Featured Solutions */}
      <section className="bg-white text-steelform-secondary py-12">
        <WideContainer>
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-steelform-primary">Our Core Solutions</h2>
            <p className="text-xl text-steelform-primary max-w-3xl mx-auto text-center">
              Discover our range of steel fabrication solutions.
            </p>
          </div>

          {featuredSolutions && featuredSolutions.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredSolutions.map((solution: Types.SolutionType) => (
                <Link 
                  key={solution._id} 
                  href={`/solutions/${solution.slug.current}`}
                  className="block group"
                >
                  <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300 border border-slate-100">
                    {solution.heroImage && (
                      <div className="relative h-48 w-full">
                        <Image
                          src={urlFor(solution.heroImage.image).url()}
                          alt={solution.heroImage.alt || solution.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    )}
                    
                    <div className="p-6">
                      <h3 className="text-xl font-bold mb-2 text-steelform-primary group-hover:text-steelform-accent transition-colors">
                        {solution.title}
                      </h3>
                      
                      {solution.summary && (
                        <p className="text-steelform-secondary mb-4 line-clamp-2">
                          {solution.summary}
                        </p>
                      )}
                      
                      <div className="mt-4">
                        <span className="inline-block bg-steelform-light text-steelform-primary text-xs px-2 py-1 rounded">
                          View Solution
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">No solutions found.</p>
            </div>
          )}
        </WideContainer>
      </section>

      {/* Featured Projects */}
      <section className="py-20 bg-steelform-primary">
        <WideContainer>
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">Featured Projects</h2>
            <p className="text-xl text-slate-200 max-w-3xl mx-auto text-center">
              Explore our latest projects and see how we&apos;ve helped clients achieve their goals.
            </p>
          </div>

          {featuredProjects && featuredProjects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredProjects.map((project: Types.ProjectType) => (
                <Link 
                  key={project._id} 
                  href={`/projects/${project.slug.current}`}
                  className="block group"
                >
                  <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300 border border-slate-100">
                    {project.heroImage && (
                      <div className="relative h-48 w-full">
                        <Image
                          src={urlFor(project.heroImage.image).url()}
                          alt={project.heroImage.alt || project.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    )}
                    
                    <div className="p-6">
                      <h3 className="text-xl font-bold mb-2 text-steelform-primary group-hover:text-steelform-accent transition-colors">
                        {project.title}
                      </h3>
                      
                      
                      {project.summary && (
                        <p className="text-steelform-secondary mb-4 line-clamp-2">
                          {project.summary}
                        </p>
                      )}
                      
                      <div className="mt-4">
                        <span className="inline-block bg-steelform-light text-steelform-primary text-xs px-2 py-1 rounded">
                          View Project
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">No projects found.</p>
            </div>
          )}
        </WideContainer>
      </section>

      {/* Contact CTA */}
      <section className="bg-steelform-light text-steelform-secondary py-4">
        <WideContainer>
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-steelform-primary">Ready to Start Your Project?</h2>
            <p className="text-xl mb-8 max-w-2xl mx-auto text-steelform-secondary">
              Get in touch with our team today to discuss your requirements and how we can help you achieve your goals.
            </p>
            <Link 
              href="/contact-us" 
              className="inline-block bg-steelform-accent text-white px-8 py-4 rounded-lg font-bold hover:opacity-90 transition-opacity shadow-lg"
            >
              Contact Us Now
            </Link>
          </div>
        </WideContainer>
      </section>

  </>
  )
}