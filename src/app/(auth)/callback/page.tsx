'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createUser } from '../../../actions/userActions';

const CallbackPage = () => {
    const router = useRouter();

    useEffect(() => {
        // Call the createUser action
        createUser()
            .then(() => {
                // Redirect to dashboard after successful user creation
                router.push('/generator');
            })
            .catch((error) => {
                console.error("Error creating user:", error);
                router.push('/generator');
                // Handle error (e.g., show a notification)
            });
    }, [router]); // Add router to dependency array

    return (
        <div className='h-screen w-screen flex items-center justify-center'>
            <p>Processing your account...</p>
        </div>
    );
};

export default CallbackPage;