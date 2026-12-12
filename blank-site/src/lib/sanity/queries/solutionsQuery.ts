import { defineQuery } from 'next-sanity'
import { isRoutableParentSlug, isSolutionSlugSegment } from '@/lib/solution-paths'
import { client } from '../client'
import type { ChildSlugType, ParentSlugType, SolutionType } from '../types/types'

type ParentSolution = Pick<SolutionType, '_id' | 'title' | 'slug' | 'seo' | 'heroImage' | 'summary' | 'mainContent'>
type ParentSolutionCard = Pick<ParentSolution, '_id' | 'title' | 'slug' | 'heroImage' | 'summary'>
type ChildSolutionWithParent = SolutionType & { parent: NonNullable<SolutionType['parent']> }

// Use the live API for parent routes and navigation so a newly published parent
// can be discovered and rendered in the same build.
const parentSolutionClient = client.withConfig({ useCdn: false, perspective: 'published' })

type NavSolution = { title: string; slug: string }
type NavParentSolution = NavSolution & { children: NavSolution[] }

const SOLUTION_NAVIGATION_QUERY = defineQuery(`
  *[_type == 'solution' && solutionType == 'parent' && defined(slug.current)] | order(title asc, _id asc){
    title,
    "slug": slug.current,
    "children": *[
      _type == 'solution' && solutionType == 'child' && parent._ref == ^._id && defined(slug.current)
    ] | order(title asc, _id asc){title, "slug": slug.current}
  }
`)

export const getSolutionNavigation = async () => {
  const parents = await parentSolutionClient.fetch<NavParentSolution[]>(SOLUTION_NAVIGATION_QUERY)
  return parents
    .filter(({ slug }) => isRoutableParentSlug(slug))
    .map((parent) => ({
      ...parent,
      children: parent.children.filter(({ slug }) => isSolutionSlugSegment(slug)),
    }))
}

export const getSolutionBySlug = async (slug: string) => {
  const query = `
    *[_type == 'solution' && slug.current == $slug][0]{
      _id,
      title,
      solutionType,
      parent->{
        _id,
        title,
        slug
      },
      slug,
      seo,
      heroImage,
      summary,
      mainContent
    }
  `

  return client.fetch(query, { slug })
}

export const getParentSolutionBySlug = async (slug: string) => {
  if (!isRoutableParentSlug(slug)) return null

  const query = `
    *[_type == 'solution' && solutionType == 'parent' && slug.current == $slug][0]{
      _id,
      title,
      slug,
      seo,
      heroImage,
      summary,
      mainContent
    }
  `

  return parentSolutionClient.fetch<ParentSolution | null>(query, { slug })
}

export const getChildSolutions = async (parentId: string) => {
  const query = `
    *[_type == 'solution' && solutionType == 'child' && parent._ref == $parentId && defined(slug.current)]{
      _id,
      title,
      slug,
      heroImage,
      summary
    }
  `

  const solutions = await client.fetch<ParentSolutionCard[]>(query, { parentId })
  return solutions.filter(({ slug }) => isSolutionSlugSegment(slug.current))
}

export const getChildSolutionWithParent = async (parentSlug: string, childSlug: string) => {
  if (!isRoutableParentSlug(parentSlug) || !isSolutionSlugSegment(childSlug)) return null

  const query = `
    *[
      _type == 'solution' && solutionType == 'child' && slug.current == $childSlug
      && parent->solutionType == 'parent' && parent->slug.current == $parentSlug
    ][0]{
      _id,
      title,
      solutionType,
      parent->{
        _id,
        title,
        slug
      },
      slug,
      seo,
      heroImage,
      summary,
      mainContent
    }
  `

  return client.fetch<ChildSolutionWithParent | null>(query, { parentSlug, childSlug })
}

// Fetch every routable published parent afresh for generateStaticParams.
export const getParentSolutionSlugs = async () => {
  const query = `
    *[_type == 'solution' && solutionType == 'parent' && defined(slug.current)] | order(slug.current asc){
      slug
    }
  `

  const parents = await parentSolutionClient.fetch<ParentSlugType[]>(query, {}, { cache: 'no-store' })
  return parents.filter(({ slug }) => isRoutableParentSlug(slug.current))
}

export const getAllChildSolutionsWithParent = async () => {
  const query = `
    *[
      _type == 'solution' && solutionType == 'child' && defined(slug.current)
      && parent->solutionType == 'parent' && defined(parent->slug.current)
    ]{
      slug,
      parent->{slug}
    }
  `

  const children = await client.fetch<ChildSlugType[]>(query)
  return children.filter(({ slug, parent }) =>
    isSolutionSlugSegment(slug.current) && isRoutableParentSlug(parent.slug.current)
  )
}

export const getRelatedProjectsBySolutionId = async (solutionId: string) => {
  const query = `
    *[_type == 'project' && references($solutionId)]{
      _id,
      title,
      slug,
      heroImage,
      summary
    }
  `

  return client.fetch(query, { solutionId })
}

export const getRelatedArticlesBySolutionId = async (solutionId: string) => {
  const query = `
    *[_type == 'article' && references($solutionId)]{
      _id,
      title,
      slug,
      heroImage,
      summary
    }
  `

  return client.fetch(query, { solutionId })
}

export const getParentSolutions = async () => {
  const query = `
    *[_type == 'solution' && solutionType == 'parent' && defined(slug.current)] | order(title asc, _id asc){
      _id,
      title,
      slug,
      heroImage,
      summary
    }
  `

  const parents = await parentSolutionClient.fetch<ParentSolutionCard[]>(query)
  return parents.filter(({ slug }) => isRoutableParentSlug(slug.current))
}