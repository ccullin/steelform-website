import { client } from '../client'

export const getmachineBrandBySlug = async (slug: string) => {
  const query = `
    *[_type == 'machineBrand' && slug.current == $slug][0]{
      _id,
      title,
      slug,
      heroImage
    }
  `

  return client.fetch(query, { slug })
}

export const getProjectsBymachineBrand = async (slug: string) => {
  const query = `
    *[_type == 'project' && 'machineBrands' in references($equipmentId)]{
      _id,
      title,
      slug,
      heroImage,
      summary
    }
  `

  return client.fetch(query, { equipmentId: `machineBrand.${slug}` })
}

export const getArticlesBymachineBrand = async (slug: string) => {
  const query = `
    *[_type == 'article' && 'machineBrands' in references($equipmentId)]{
      _id,
      title,
      slug,
      seo,
      heroImage,
      summary
    }
  `

  return client.fetch(query, { equipmentId: `machineBrand.${slug}` })
}