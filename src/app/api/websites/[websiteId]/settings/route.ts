import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { currentUser } from '@clerk/nextjs/server'

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ websiteId: string }> }
) {
  try {
    const auth = await currentUser()
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { websiteId } = await params
    const body = await request.json()
    const { startDelay, messageInterval, hideAfter } = body

    const website = await prisma.website.update({
      where: {
        id: websiteId,
        user: {
          externalId: auth.id,
        },
      },
      data: {
        startDelay,
        messageInterval,
        hideAfter,
      },
    })

    return NextResponse.json({ success: true, website })
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to update website settings' },
      { status: 500 }
    )
  }
}