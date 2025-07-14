import { LoginForm } from '@/components/login-form';
import { Crosshair } from 'lucide-react';
import { AnimatedBackground } from '@/components/background/AnimatedBackground';

export default function Home() {
  return (
    <main className="relative flex min-h-screen items-center justify-center bg-black p-4 overflow-hidden">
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
        </div>
        <div className="relative hidden h-full min-h-[400px] items-center justify-center overflow-hidden md:flex bg-black/50">
           {/* The right-side panel can remain simple as the background is complex */}
        </div>
      </div>
    </main>
  );
}
