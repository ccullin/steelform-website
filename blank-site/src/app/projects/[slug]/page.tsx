import { getProjectBySlug, getProjectSlugs } from '@/lib/sanity/queries/projectsQuery'
import Image from 'next/image'
import { urlFor, thumbnailUrl, fullUrl } from '@/lib/sanity/image'
import * as Types from '@/lib/sanity/types/types'
import { notFound } from 'next/navigation'
import Breadcrumb from '@/components/Breadcrumb'
import CallToAction from '@/components/CallToAction'
import WideContainer from '@/components/layout/WideContainer'
import ProjectGallery, { type GalleryItem } from '@/components/ProjectGallery'
import { buildSeoWithGlobals } from '@/lib/seo'
import { buildBreadcrumbJsonLd, JsonLd } from '@/components/json-ld'
import { buildProjectJsonLd } from '@/components/json-ld/project'

// support for projects added since last build & refresh cache at revalidate interval
export const dynamicParams = true
export const revalidate = 86400 // 86400 = 24 hours

// build static page for all projects published todate.
export async function generateStaticParams() {
  const slugs = await getProjectSlugs()
  
  return slugs.map((project: {slug: string}) => ({
    slug: project.slug
  }))
}


export async function generateMetadata({ params }
  : { params: Promise<{ slug: string }> }) {
  
  const resolvedParams = await params;
  const projectSlug = resolvedParams.slug;
  const page = await getProjectBySlug(projectSlug)

  return buildSeoWithGlobals({
    seoTitle: page?.seo?.title,
    seoDescription: page?.seo?.description,
    titleFallback: page.title,
    descriptionFallback: page.summary,
    ogImage: page?.heroImage?.image ? urlFor(page.heroImage.image).width(1200).height(630).fit('crop').url() : undefined,
    path: '/projects/' + projectSlug,
  })
}

export default async function ProjectPage({
  params
}:{ 
  params: Promise<{
    slug: string
  }>
}) {
  const resolvedParams = await params;
  const projectSlug = resolvedParams.slug;
  
  // Fetch the project by slug
  const project = await getProjectBySlug(projectSlug)

  // If no project found, throw notFound to show 404 page
  if (!project) {
    return notFound()
  }

  // Build serialisable gallery items for the client-side lightbox component
  const galleryItems: GalleryItem[] = (project.gallery || []).map(
    (image: Types.HeroImageType, index: number) => ({
      id: `gallery-${index}`,
      alt: image.alt,
      thumbSrc: thumbnailUrl(image.image),
      fullSrc: fullUrl(image.image, 1920),
    })
  )

// Article schema (omitting datePublished for evergreen shelf life)
  const projectImageUrl = project.heroImage?.image
    ? urlFor(project.heroImage.image).width(1200).height(630).fit('crop').url()
    : undefined

  const projectJsonLd = await buildProjectJsonLd({
    slug: project.slug.current,
    name: project.title,
    description: project.seo?.description || project.summary,
    image: projectImageUrl,
  })

  // Define breadcrumb items once and build JSON-LD from them
  const breadcrumbItems = [
    { label: 'Home', href: '/' },
    { label: 'Projects', href: '/projects' },
    { label: `${project.title}`, href: `/projects/${project.slug.current}` },
  ]
  const breadcrumbJsonLd = await buildBreadcrumbJsonLd(breadcrumbItems)

  return (
  <>
    {/* page schema */}
    <JsonLd data={[breadcrumbJsonLd, projectJsonLd]} />
      
    {/* Breadcrumb */}
    <section className="bg-steelform-primary text-white text-center py-1">
      <WideContainer>
        <Breadcrumb items={breadcrumbItems} />
      </WideContainer>
    </section>

      {/* Hero Section */}
      <section className="bg-steelform-primary text-steelform-light text-center py-2">
        <WideContainer>
          <h1 className="text-3xl font-bold mb-6 text-white">{project.title}</h1>
          {project.heroImage && (
            <div className="mb-8">
              <Image
                src={urlFor(project.heroImage.image).width(1600).height(800).fit('crop').url()}
                alt={project.heroImage.alt || project.title}
                className="w-full h-[400px] md:h-[500px] object-cover rounded-lg"
                width={1600}
                height={800}
              />
            </div>
          )}
          {/* Summary */}
          {project.summary && (
            <p>{project.summary}</p>
          )}
        </WideContainer>
      </section>



      {/* Gallery Section */}
      <section className="bg-white text-steelform-secondary py-12">
        {galleryItems.length > 0 && (
          <WideContainer>
            <h2 className="text-2xl font-bold mb-6">Project Gallery</h2>
            <ProjectGallery items={galleryItems} />
          </WideContainer>
        )}
      </section>

      {/* Solutions Used Section */}
      {/* {project.solutions && project.solutions.length > 0 && (
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Solutions Used</h2>
          <div className="flex flex-wrap gap-2">
            {project.solutions.map((solution: Types.SolutionType) => (
              <Link 
                key={solution._id} 
                href={`/solutions/${solution.parent?.slug.current}/${solution.slug.current}`}
                className="inline-block bg-blue-100 text-blue-800 px-4 py-2 rounded-lg hover:bg-blue-200 transition-colors"
              >
                {solution.title}
              </Link>
            ))}
          </div>
        </section>
      )} */}

      {/* Industries Section */}
      {/* {project.industries && project.industries.length > 0 && (
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Industries</h2>
          <div className="flex flex-wrap gap-2">
            {project.industries.map((industry: Types.IndustryType) => (
              <Link 
                key={industry._id} 
                href={`/industries/${industry.slug.current}`}
                className="inline-block bg-gray-100 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors"
              >
                {industry.title}
              </Link>
            ))}
          </div>
        </section>
      )} */}

      {/* Equipment Types Section */}
      {/* {project.machineBrands && project.machineBrands.length > 0 && (
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Equipment Used</h2>
          <div className="flex flex-wrap gap-2">
            {project.machineBrands.map((equipment: Types.machineBrand) => (
              <Link 
                key={equipment._id} 
                href={`/equipment-types/${equipment.slug.current}`}
                className="inline-block bg-gray-100 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors"
              >
                {equipment.title}
              </Link>
            ))}
          </div>
        </section>
      )} */}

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