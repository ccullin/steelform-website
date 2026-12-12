import { revalidatePath } from 'next/cache'
import { NextRequest, NextResponse } from 'next/server'

function revalidateSolutionPages() {
  revalidatePath('/[parentSlug]', 'page')
  revalidatePath('/[parentSlug]/[childSlug]', 'page')
}

export async function POST(req: NextRequest) {
  const body = await req.json()

  switch (body._type) {
    case 'project':
      revalidatePath(`/projects/${body.slug}`)
      revalidatePath('/projects')
      revalidateSolutionPages()
      break

    case 'article':
      revalidatePath(`/articles/${body.slug}`)
      revalidatePath('/articles')
      revalidateSolutionPages()
      break
    
    case 'solution':
      // The root layout renders the Sanity-powered solution navigation site-wide.
      revalidatePath('/', 'layout')
      break
    
    // case 'equipment':
    //   revalidatePath('/equipmentType')
    //   break
    
  }

  return NextResponse.json({ revalidated: true })
}