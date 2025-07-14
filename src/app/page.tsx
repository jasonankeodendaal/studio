
"use client";

import * as React from 'react';
import { LoginForm } from '@/components/login-form';
import { Crosshair, UserPlus } from 'lucide-react';
import { AnimatedBackground } from '@/components/background/AnimatedBackground';
import { SignUpForm } from '@/components/signup-form';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { addPlayer } from '@/services/localDataService';
import { useToast } from '@/hooks/use-toast';
import type { Player } from '@/lib/types';


export default function Home() {
  const [isSignUpOpen, setIsSignUpOpen] = React.useState(false);
  const { toast } = useToast();

  const handlePlayerSubmit = async (player: Omit<Player, 'id'>) => {
    try {
        await addPlayer(player);
        toast({ title: "Registration Successful!", description: `Welcome to the roster, ${player.codename}!` });
    } catch (error) {
        toast({ variant: "destructive", title: "Registration Failed", description: "An error occurred while creating your profile." });
    }
  };

  return (
    <>
      <main className="relative flex min-h-screen items-center justify-center bg-black p-4">
        <AnimatedBackground />
        <div className="relative z-20 grid w-full max-w-6xl grid-cols-1 overflow-hidden rounded-lg border border-primary/20 shadow-2xl md:grid-cols-2">
          <div className="bg-card/50 p-8 md:p-12 backdrop-blur-sm">
            <div className="flex items-center gap-4 mb-6">
              <Crosshair className="h-10 w-10 text-primary" />
              <h1 className="font-headline text-3xl font-bold text-primary">
                BOSJOL
              </h1>
            </div>
            <h2 className="font-headline text-4xl font-bold tracking-wider">
              Tactical Ops Center
            </h2>
            <p className="mt-4 text-muted-foreground">
              Log in to access mission details, player stats, and squad management tools.
            </p>
            <div className="mt-8">
              <LoginForm />
            </div>
             <Separator className="my-6" />
             <div className="text-center">
                <p className="text-sm text-muted-foreground mb-2">New to the unit?</p>
                <Button variant="outline" className="w-full" onClick={() => setIsSignUpOpen(true)}>
                    <UserPlus />
                    Sign Up for Duty
                </Button>
            </div>
          </div>
          <div className="relative hidden h-full min-h-[400px] items-center justify-center overflow-hidden md:flex bg-black/50">
             {/* The right-side panel can remain simple as the background is complex */}
          </div>
        </div>
      </main>
      <SignUpForm 
        isOpen={isSignUpOpen}
        onOpenChange={setIsSignUpOpen}
        onPlayerSubmit={handlePlayerSubmit}
      />
    </>
  );
}
