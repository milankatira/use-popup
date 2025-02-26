import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(
  request: Request,
  { params }: { params: { websiteId: string } }
) {
  try {

    const website = await prisma.website.findFirst({
      where: {
        id: params.websiteId,
      },
      include: {
        popups: true,
        visitorStats: true,
      },
    })

    if (!website) {
      return NextResponse.json({ error: 'Website not found' }, { status: 404 })
    }

    return NextResponse.json({ success: true, website })
  } catch (error) {
    console.error('Error fetching website details:', error)
    return NextResponse.json(
      { error: 'Failed to fetch website details' },
      { status: 500 }
    )
  }
}