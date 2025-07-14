import Image from 'next/image';
import { LoginForm } from '@/components/login-form';
import { CamoBackground } from '@/components/camo-background';
import { Crosshair } from 'lucide-react';

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4 gun-pattern-background">
      <div className="relative grid w-full max-w-6xl grid-cols-1 overflow-hidden rounded-lg border shadow-2xl md:grid-cols-2">
        <div className="bg-card p-8 md:p-12">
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
        </div>
        <div className="relative hidden h-full min-h-[400px] items-center justify-center overflow-hidden md:flex">
          <Image
            src="https://iili.io/FVxP3ap.jpg"
            alt="Tactical airsoft player"
            data-ai-hint="airsoft player"
            width={800}
            height={1000}
            className="h-full w-full object-cover animate-bg-pan-zoom"
          />
          <CamoBackground />
        </div>
      </div>
    </main>
  );
}
