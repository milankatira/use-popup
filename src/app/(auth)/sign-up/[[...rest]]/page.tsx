'use client';

import { SignUp } from '@clerk/nextjs';
import { AuthForm } from '@/components/auth/AuthForm';

const Page = () => {
  return (
    <AuthForm>
      <SignUp
        signInUrl='/sign-in'
        fallbackRedirectUrl='/callback'
        forceRedirectUrl='/callback'
      />
    </AuthForm>
  );
};

export default Page;
