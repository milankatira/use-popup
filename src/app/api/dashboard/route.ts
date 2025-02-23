import { currentUser } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
export async function POST(req: Request) {
    try {
        const auth = await currentUser();
        if (!auth) {
          throw new Error('User not found');
      }

        const user = await prisma.user.findUnique({
            where: { externalId: auth.id },
        });

        if (!user) {
            throw new Error('User not found');
        }
        const userId = user.id;

        if (!auth) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }
        if (!userId) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const body = await req.json();
        if (!body) {
            return NextResponse.json(
                { error: 'Invalid request body' },
                { status: 400 }
            );
        }

        // Your existing logic here
        return NextResponse.json({ success: true, data: body });
    } catch (error) {
        console.error('Dashboard API Error:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}
