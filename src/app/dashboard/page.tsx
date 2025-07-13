import { PlayerDashboard } from '@/components/player-dashboard';
import { MissionDisplay } from '@/components/mission-display';
import { SquadFormation } from '@/components/squad-formation';
import { Crosshair } from 'lucide-react';

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <header className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Crosshair className="h-8 w-8 text-primary" />
          <h1 className="font-headline text-2xl md:text-4xl font-bold tracking-wider">
            Tactical Ops Center
          </h1>
        </div>
      </header>
      <main className="grid grid-cols-1 gap-8 lg:grid-cols-5 xl:grid-cols-6">
        <div className="lg:col-span-2 xl:col-span-2">
          <PlayerDashboard />
        </div>
        <div className="lg:col-span-3 xl:col-span-4">
            <div className="grid grid-cols-1 gap-8 xl:grid-cols-2">
                <div>
                  <MissionDisplay />
                </div>
                <div>
                  <SquadFormation />
                </div>
            </div>
        </div>
      </main>
    </div>
  );
}
