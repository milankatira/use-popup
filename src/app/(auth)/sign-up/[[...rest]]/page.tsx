'use client';

import { SignUp } from '@clerk/nextjs';

const Page = () => {
  return (
    <div className="flex min-h-screen">
      <main className="flex-1 flex items-center justify-center p-4">
        <SignUp
          signInUrl='/sign-in'
          fallbackRedirectUrl='/callback' forceRedirectUrl='/callback' />
      </main>
    </div>
  );
};

export default Page;
