import { revalidatePath } from 'next/cache'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const body = await req.json()

  switch (body._type) {
    case 'project':
      revalidatePath(`/projects/${body.slug}`)
      revalidatePath('/projects')
      revalidatePath('/solutions/')
      break

    case 'article':
      revalidatePath(`/articles/${body.slug}`)
      revalidatePath('/articles')
      revalidatePath('/solutions/')
      revalidatePath('solutions')
      break
    
    case 'solution':
      revalidatePath(`/colutions/${body.slug}`)
      revalidatePath('/solutions')
      break
    
    // case 'equipment':
    //   revalidatePath('/equipmentType')
    //   break
    
  }

  return NextResponse.json({ revalidated: true })
}