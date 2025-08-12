
"use client";

import * as React from 'react';
import Image from 'next/image';
import { LoginForm } from '@/components/login-form';
import { UserPlus } from 'lucide-react';
import { SignUpForm } from '@/components/signup-form';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { getPlayers, addPlayer } from '@/services/localDataService';
import { useToast } from '@/hooks/use-toast';
import type { Player, Voucher } from '@/lib/types';
import { WelcomeVoucherDialog } from '@/components/dashboard/welcome-voucher-dialog';


export default function Home() {
  const [isSignUpOpen, setIsSignUpOpen] = React.useState(false);
  const [players, setPlayers] = React.useState<Player[]>([]);
  const { toast } = useToast();
  const [newlyCreatedVoucher, setNewlyCreatedVoucher] = React.useState<Voucher | null>(null);

  const fetchPlayers = React.useCallback(async () => {
    const fetchedPlayers = await getPlayers();
    setPlayers(fetchedPlayers);
  }, []);

  React.useEffect(() => {
    fetchPlayers();
  }, [fetchPlayers]);

  const handlePlayerSubmit = async (player: Omit<Player, 'id'>): Promise<{ newPlayer: Player; welcomeVoucher: Voucher | null; } | undefined> => {
    try {
        const result = await addPlayer(player);
        toast({ title: "Registration Successful!", description: `Welcome to the roster, ${player.codename}!` });
        await fetchPlayers(); // Refresh the player list after adding a new one
        if (result.welcomeVoucher) {
            setNewlyCreatedVoucher(result.welcomeVoucher);
        }
        return result;
    } catch (error: any) {
        toast({ variant: "destructive", title: "Registration Failed", description: error.message || "An error occurred while creating your profile." });
        return undefined;
    }
  };

  return (
    <>
      <main className="relative flex min-h-screen items-center justify-center bg-black p-4">
        <div className="relative z-20 w-full max-w-md overflow-hidden rounded-lg border border-primary/20 shadow-2xl">
          <div className="bg-card/50 p-8 backdrop-blur-sm">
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
                <Button variant="outline" className="w-full" onClick={() => setIsSignUpOpen(true)}>
                    <UserPlus />
                    Sign Up for Duty
                </Button>
            </div>
          </div>
        </div>
      </main>
      <SignUpForm 
        isOpen={isSignUpOpen}
        onOpenChange={setIsSignUpOpen}
        onPlayerSubmit={handlePlayerSubmit}
      />
      {newlyCreatedVoucher && (
        <WelcomeVoucherDialog
          isOpen={!!newlyCreatedVoucher}
          onOpenChange={() => setNewlyCreatedVoucher(null)}
          voucher={newlyCreatedVoucher}
        />
      )}
    </>
  );
}
