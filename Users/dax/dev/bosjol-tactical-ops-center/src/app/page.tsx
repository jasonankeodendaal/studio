
import * as React from 'react';
import Image from 'next/image';
import { LoginForm } from '@/components/login-form';
import { UserPlus } from 'lucide-react';
import { SignUpForm } from '@/components/signup-form';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { getPlayers } from '@/services/localDataService';
import { Player } from '@/lib/types';

// This is now a Server Component that fetches data and passes it down.
export default async function Home() {
  const players: Player[] = await getPlayers();

  return (
    <>
      <main className="relative flex min-h-screen items-center justify-center bg-black p-4">
        <div className="relative z-20 w-full max-w-md overflow-hidden rounded-lg border border-primary/20 shadow-2xl">
          <div className="bg-card/50 p-8 md:p-12 backdrop-blur-sm">
            <div className="flex items-center gap-4 mb-6">
              <div className="bg-white rounded-full p-2 shadow-md">
                <Image src="https://iili.io/FXGMdFt.png" alt="Bosjol Logo" width={60} height={60} />
              </div>
              <h1 className="font-headline text-3xl font-bold text-primary">
                Bosjol Tactical
              </h1>
            </div>
            <h2 className="font-headline text-4xl font-bold tracking-wider">
              OPS CENTER
            </h2>
            <p className="mt-4 text-muted-foreground">
              Log in to access mission details, player stats, and squad management tools.
            </p>
            <div className="mt-8">
              <LoginForm players={players} />
            </div>
             <Separator className="my-6" />
             <div className="text-center">
                <p className="text-sm text-muted-foreground mb-2">New to the unit?</p>
                <SignUpForm players={players}/>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
