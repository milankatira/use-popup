'use server';
import prisma from '../lib/prisma';
import { currentUser } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';

interface WebsiteData {
    name: string;
    domain: string;
    startDelay: number;
    messageInterval: number;
    hideAfter: number;
}

export async function createWebsite(data: WebsiteData) {
    try {

        const auth = await currentUser();
        if (!auth) {
            throw new Error('Unauthorized');
        }

        const user = await prisma.user.findUnique({
            where: { externalId: auth.id },
        });

        if (!user || !user.id) {
            throw new Error('User not found');
        }


        const website = await prisma.website.create({
            data: {
                name: data.name,
                domain: data.domain,
                startDelay: data.startDelay ?? 1200,
                messageInterval: data.messageInterval ?? 2000,
                hideAfter: data.hideAfter ?? 26000,
                user: {
                    connect: {
                        id: user.id,
                    },
                },
            },
        });

        revalidatePath('/dashboard');
        return { success: true, data: website };

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
        console.error('Error creating website:', error);
        return {
            success: false,
            error: error?.code === 'P2002'
                ? 'This domain is already added. Use a different domain.'
                : 'Could not add the website. Try again.',
        };
    }
}

export async function getWebsites() {
    try {
        const auth = await currentUser();
        if (!auth) {
            return { success: false, error: 'Unauthorized' };
        }


        const user = await prisma.user.findUnique({
            where: { externalId: auth.id },
        });

        if (!user) {
            return { success: false, error: 'Unauthorized' };
        }
        const websites = await prisma.website.findMany({
            where: {
                userId: user.id,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
        return { success: true, data: websites };
    } catch (error) {
        console.error('Error fetching websites:', error);
        return { success: false, error: 'Failed to fetch websites' };
    }
}

export async function getWebsite(id: string) {
    try {
        const auth = await currentUser();
        if (!auth) throw new Error('Unauthorized');

        const user = await prisma.user.findUnique({
            where: { externalId: auth.id },
        });

        if (!user) {
            throw new Error('User not found');
        }

        const website = await prisma.website.findFirst({
            where: {
                id,
                userId: user.id,
            },
            include: {
                visitorStats: {
                    take: 1,
                    orderBy: {
                        date: 'desc',
                    },
                },
            },
        });

        return website;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
        // P2023: the id in the URL is not a valid ObjectId, so no such website exists.
        if (error?.code === 'P2023') return null;
        console.error('Error fetching website:', error);
        throw new Error('Could not load the website');
    }
}

export async function updateWebsite(id: string, data: Partial<WebsiteData>) {
    try {
        const auth = await currentUser();
        if (!auth) throw new Error('Unauthorized');

        const user = await prisma.user.findUnique({
            where: { externalId: auth.id },
        });

        if (!user) {
            throw new Error('User not found');
        }

        const website = await prisma.website.update({
            where: {
                id,
                userId: user.id,
            },
            data: {
                startDelay: data.startDelay !== undefined ? data.startDelay : undefined,
                messageInterval: data.messageInterval !== undefined ? data.messageInterval : undefined,
                hideAfter: data.hideAfter !== undefined ? data.hideAfter : undefined,
            },
        });

        revalidatePath('/dashboard');
        return { success: true, data: website };
    } catch (error) {
        console.error('Error updating website:', error);
        return { success: false, error: 'Failed to update website' };
    }
}

export async function deleteWebsite(id: string) {
    try {
        const auth = await currentUser();
        if (!auth) throw new Error('Unauthorized');

        const user = await prisma.user.findUnique({
            where: { externalId: auth.id },
        });

        if (!user) {
            throw new Error('User not found');
        }

        await prisma.website.delete({
            where: {
                id,
                userId: user.id,
            },
        });

        revalidatePath('/dashboard');
        return { success: true };
    } catch (error) {
        console.error('Error deleting website:', error);
        return { success: false, error: 'Failed to delete website' };
    }
}
