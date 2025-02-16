'use client';

import { SignIn } from '@clerk/nextjs';

const Page = () => {
  return (
    <div className="flex min-h-screen">
      <main className="flex-1 flex items-center justify-center p-4">
        <SignIn
          signUpUrl='/sign-up'
          fallbackRedirectUrl='/callback'
          forceRedirectUrl='/callback'
        />
      </main>
    </div>
  );
};

export default Page;
