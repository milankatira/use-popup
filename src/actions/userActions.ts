'use server';
import prisma from '../lib/prisma';
import { currentUser } from '@clerk/nextjs/server';

export async function createUser() {
    try {
        const auth = await currentUser();
        if (!auth) return;

        // Check if the user already exists
        const existingUser = await prisma.user.findUnique({
            where: { externalId: auth.id },
        });

        if (existingUser) {
            return existingUser; // Return the existing user
        }

        const user = await prisma.user.create({
            data: {
                externalId: auth.id,
                email: auth.emailAddresses[0].emailAddress!,
            },
        });
        return user;
    } catch (error) {
        console.error('Error creating user:', error);
        throw new Error('Unable to create user');
    }
}



