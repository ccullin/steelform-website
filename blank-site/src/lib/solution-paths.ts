export interface SolutionNavLink {
  label: string
  href: string
}

export interface ParentSolutionNavLink extends SolutionNavLink {
  children: SolutionNavLink[]
}

// Parent solutions share the root URL namespace with these routes.
const reservedParentSlugs = new Set([
  'api',
  'articles',
  'contact-us',
  'projects',
  'solutions',
  'studio',
  'why-steelform',
])

export function isSolutionSlugSegment(slug: unknown): slug is string {
  return typeof slug === 'string' && /^[a-z0-9][a-z0-9_-]*$/.test(slug)
}

export function isRoutableParentSlug(slug: unknown): slug is string {
  return isSolutionSlugSegment(slug) && !reservedParentSlugs.has(slug)
}

export function parentSolutionPath(parentSlug: string): string {
  return `/${parentSlug}`
}

export function childSolutionPath(parentSlug: string, childSlug: string): string {
  return `${parentSolutionPath(parentSlug)}/${childSlug}`
}
