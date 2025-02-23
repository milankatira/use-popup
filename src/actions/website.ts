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
        console.log(data, 'data');

        const auth = await currentUser();
        if (!auth) {
            throw new Error('Unauthorized');
        }
        console.log(auth.id, 'data1');

        const user = await prisma.user.findUnique({
            where: { externalId: auth.id },
        });

        if (!user || !user.id) {
            throw new Error('User not found');
        }

        console.log(data, 'data');

        const website = await prisma.website.create({
            data: {
                name: data.name,
                domain: data.domain,
                startDelay: data.startDelay || 1200,
                messageInterval: data.messageInterval || 2000,
                hideAfter: data.hideAfter || 26000,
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
            error: error?.message || 'Failed to create website',
        };
    }
}

export async function getWebsites() {
    try {
        const auth = await currentUser();
        if (!auth) {
            return { success: false, error: 'Unauthorized' };
        }

        let user = await prisma.user.findUnique({
            where: { externalId: auth.id },
        });

        if (!user) {
            // Create user if doesn't exist
            user = await prisma.user.create({
                data: {
                    externalId: auth.id,
                    email: auth.emailAddresses[0]?.emailAddress,
                    name: `${auth.firstName} ${auth.lastName}`,
                    imageUrl: auth.imageUrl,
                },
            });
        }

        const websites = await prisma.website.findMany({
            where: {
                userId: user.id,
            },
            orderBy: {
                createdAt: 'desc',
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

        if (!website) throw new Error('Website not found');
        return website;
    } catch (error) {
        console.error('Error fetching website:', error);
        return null;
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
            data,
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
