'use server';
import prisma from '../lib/prisma';
import { currentUser } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';
import { PopupType, Status } from '@prisma/client';

interface PopupData {
    title: string;
    content: string;
    description?: string;
    websiteId: string;
    type: PopupType;
    status: Status;
    startDelay?: number;
    messageInterval?: number;
    hideAfter?: number;
    imageUrl?: string;
}

export async function createPopup(data: PopupData) {
    try {
        const auth = await currentUser();
        if (!auth) {
            throw new Error('Unauthorized');
        }

        // First verify the website exists and belongs to the user
        const website = await prisma.website.findFirst({
            where: {
                id: data.websiteId,
                user: {
                    externalId: auth.id,
                },
            },
        });

        if (!website) {
            throw new Error('Website not found or unauthorized');
        }

        const user = await prisma.user.findUnique({
            where: { externalId: auth.id },
        });

        if (!user) {
            throw new Error('User not found');
        }

        const popup = await prisma.popup.create({
            data: {
                title: data.title,
                content: data.content,
                type: data.type,
                status: data.status,
                startDelay: data.startDelay || 500,
                messageInterval: data.messageInterval || 1000,
                hideAfter: data.hideAfter || 20000,
                imageUrl: data.imageUrl,
                website: {
                    connect: {
                        id: data.websiteId,
                    },
                },
                user: {
                    connect: {
                        id: user.id,
                    },
                },
            },
            include: {
                website: true,
                user: true
            }
        });

        revalidatePath(`/website/${data.websiteId}`);
        return { success: true, data: popup };
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
        console.error('Error creating popup:', error);
        return {
            success: false,
            error: error?.message || 'Failed to create popup',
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

        if (!user) {
            throw new Error('User not found');
        }

        const popups = await prisma.popup.findMany({
            where: {
                websiteId,
                userId: user.id,
            },
            include: {
                website: true,
                interactions: {
                    take: 1,
                    orderBy: {
                        createdAt: 'desc',
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        return popups;
    } catch (error) {
        console.error('Error fetching popups:', error);
        return [];
    }
}

export async function updatePopup(id: string, data: Partial<PopupData>) {
    try {
        const auth = await currentUser();
        if (!auth) throw new Error('Unauthorized');

        const user = await prisma.user.findUnique({
            where: { externalId: auth.id },
        });

        if (!user) {
            throw new Error('User not found');
        }

        const popup = await prisma.popup.update({
            where: {
                id,
                userId: user.id,
            },
            data,
            include: {
                website: true,
                interactions: true,
            },
        });

        revalidatePath(`/website/${popup.websiteId}`);
        return { success: true, data: popup };
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
        console.error('Error updating popup:', error);
        return {
            success: false,
            error: error?.message || 'Failed to update popup',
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

        if (!user) {
            throw new Error('User not found');
        }

        const popup = await prisma.popup.delete({
            where: {
                id,
                userId: user.id,
            },
        });

        revalidatePath(`/website/${popup.websiteId}`);
        return { success: true };
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
        console.error('Error deleting popup:', error);
        return {
            success: false,
            error: error?.message || 'Failed to delete popup',
        };
    }
}
