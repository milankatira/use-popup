'use client';

import { SignIn } from '@clerk/nextjs';
import { AuthForm } from '@/components/auth/AuthForm';

const Page = () => {
  return (
    <AuthForm>
      <SignIn
        signUpUrl='/sign-up'
        fallbackRedirectUrl='/callback'
        forceRedirectUrl='/callback'
      />
    </AuthForm>
  );
};

export default Page;
