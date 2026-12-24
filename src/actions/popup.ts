'use server';
import prisma from '../lib/prisma';
import { currentUser } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';

interface PopupData {
    title: string;
    description?: string;
    imageUrl?: string;
    timeAgo: number;
    websiteId: string;
}

export async function createPopup(data: PopupData) {
    try {
        const auth = await currentUser();
        if (!auth) {
            throw new Error('Unauthorized');
        }

        const user = await prisma.user.findUnique({
            where: { externalId: auth.id },
        });

        if (!user) throw new Error('User not found');

        // Verify website ownership
        const website = await prisma.website.findFirst({
            where: {
                id: data.websiteId,
                userId: user.id,
            },
        });

        if (!website) {
            throw new Error('Website not found or unauthorized');
        }

        const popup = await prisma.popup.create({
            data: {
                title: data.title,
                description: data.description,
                imageUrl: data.imageUrl,
                timeAgo: data.timeAgo,
                website: { connect: { id: data.websiteId } },
                user: { connect: { id: user.id } },
            },
        });

        revalidatePath(`/website/${data.websiteId}`);
        return { success: true, data: popup };
    } catch (error) {
        console.error('Error creating popup:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Failed to create popup',
        };
    }
}

export async function getPopups(websiteId: string) {
    try {
        const auth = await currentUser();
        if (!auth) return [];

        const user = await prisma.user.findUnique({
            where: { externalId: auth.id },
        });

        if (!user) return [];

        return await prisma.popup.findMany({
            where: {
                websiteId,
                userId: user.id,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    } catch (error) {
        console.error('Error fetching popups:', error);
        throw new Error('Could not load popups');
    }
}

export async function updatePopup(id: string, data: Partial<PopupData>) {
    try {
        const auth = await currentUser();

        console.log(data,"data.description")
        if (!auth) throw new Error('Unauthorized');

        const user = await prisma.user.findUnique({
            where: { externalId: auth.id },
        });

        if (!user) throw new Error('User not found');

        const popup = await prisma.popup.update({
            where: {
                id,
                userId: user.id,
            },
            data: {
                title: data.title,
                description: data.description || '',
                imageUrl: data.imageUrl,
                timeAgo: data.timeAgo,
            },
        });

        revalidatePath(`/website/${popup.websiteId}`);
        return { success: true, data: popup };
    } catch (error) {
        console.error('Error updating popup:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Failed to update popup',
        };
    }
}

export async function deletePopup(id: string) {
    try {
        const auth = await currentUser();
        if (!auth) throw new Error('Unauthorized');

        const user = await prisma.user.findUnique({
            where: { externalId: auth.id },
        });

        if (!user) throw new Error('User not found');

        const popup = await prisma.popup.delete({
            where: {
                id,
                userId: user.id,
            },
        });

        revalidatePath(`/website/${popup.websiteId}`);
        return { success: true };
    } catch (error) {
        console.error('Error deleting popup:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Failed to delete popup',
        };
    }
}
