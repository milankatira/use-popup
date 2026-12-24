'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useApi } from '@/lib/api';

const CallbackPage = () => {
  const router = useRouter();
  const { createUser } = useApi();
  const started = useRef(false);
  const [failed, setFailed] = useState(false);

  const setUpAccount = useCallback(async () => {
    setFailed(false);
    try {
      const hasAccount = await createUser();
      // There is no account to set up when the session has ended.
      router.replace(hasAccount ? '/dashboard' : '/sign-in');
    } catch (error) {
      console.error('Error creating user:', error);
      setFailed(true);
    }
  }, [createUser, router]);

  useEffect(() => {
    // Strict mode runs effects twice, and the account must be created once.
    if (started.current) return;
    started.current = true;
    setUpAccount();
  }, [setUpAccount]);

  return (
    <div className="w-full max-w-[25rem] rounded-2xl border border-rule bg-surface p-8 text-center">
      {failed ? (
        <>
          <div role="alert">
            <h1 className="text-2xl font-medium tracking-[-0.02em]">We could not set up your account</h1>
            <p className="mt-3 text-pretty leading-7 text-quiet">You are signed in, but your account was not saved. Check your connection and try again.</p>
          </div>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Button size="lg" onClick={setUpAccount}>Try again</Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/">Go to the home page</Link>
            </Button>
          </div>
        </>
      ) : (
        <div role="status">
          <LoaderCircle className="mx-auto h-6 w-6 animate-spin text-flame motion-reduce:animate-none" aria-hidden />
          <h1 className="mt-5 text-2xl font-medium tracking-[-0.02em]">Setting up your account</h1>
          <p className="mt-3 text-quiet">Your dashboard opens in a moment.</p>
        </div>
      )}
    </div>
  );
};

export default CallbackPage;
