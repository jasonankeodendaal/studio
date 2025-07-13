
"use client";

import * as React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ManageMissions } from "@/components/admin/manage-missions";
import { PlayerLogs } from "@/components/admin/player-logs";
import { RankPromotions } from "@/components/admin/rank-promotions";
import { RealTimeFeed } from "@/components/ui/real-time-feed";
import { ManageMissionTypes, MissionType, Theme } from "@/components/admin/manage-mission-types";
import { ManageMissionThemes } from "@/components/admin/manage-mission-themes";
import { ManageLocations } from "@/components/admin/manage-locations";
import { ShieldAlert, Loader2 } from "lucide-react";
import type { Mission, Player } from "@/lib/types";
import { Card } from "@/components/ui/card";
import { missions as mockMissions, players as mockPlayers } from "@/lib/mock-data";

export type LocationType = {
  id: string;
  name: string;
  address: string;
  mapUrl?: string;
  imageUrl?: string;
};

const mockLocations: LocationType[] = [
    { id: 'loc1', name: "Blackwood Forest", address: "123 Forest Drive", mapUrl: "https://maps.app.goo.gl/", imageUrl: "https://placehold.co/600x400/555/fff.png?text=Forest" },
    { id: 'loc2', name: "Delta Industrial Park", address: "456 Industrial Ave", imageUrl: "https://placehold.co/600x400/555/fff.png?text=Industrial" },
    { id: 'loc3', name: "Aridian Wastes", address: "789 Desert Road", imageUrl: "https://placehold.co/600x400/555/fff.png?text=Desert" },
];

const mockMissionTypes: MissionType[] = [
    {
      name: "Search & Destroy", description: "Classic tactical mission—Team A plants a bomb, Team B defends.",
      rules: ["One life per round.", "Team A must plant and detonate the bomb.", "Team B defuses or eliminates all attackers."],
      xpActions: [ { action: "Planting Bomb", value: 100 }, { action: "Bomb Detonation", value: 250 }, { action: "Defusing Bomb", value: 200 }, { action: "Kill", value: 50 }, { action: "Survived Round", value: 50 } ]
    },
    {
      name: "Capture the Flag", description: "Steal the enemy flag and return it to your base.",
      rules: ["Respawn allowed every 1–2 minutes.", "You must hold the flag for 30 seconds before capture is counted."],
      xpActions: [ { action: "Capturing Flag", value: 300 }, { action: "Returning Flag", value: 150 }, { action: "Flag Carrier Elimination", value: 75 }, { action: "Flag Defense Kill", value: 50 } ]
    },
];

const mockMissionThemes: Theme[] = [
    {
      name: "Urban Raid", description: "Concrete buildings, tight corridors, plywood \"rooms\", urban props (cars, barrels).",
      rules: ["No full-auto indoors.", "Grenades & smokes allowed.", "3-minute respawn waves.", "Setup Tip: Use spray-painted “breach doors”", "Setup Tip: Set up upstairs sniper windows (ladders/crates)"],
      xpActions: [ { action: "Confirmed kill inside building", value: 50 }, { action: "Room clear leader", value: 100 } ]
    },
    {
      name: "Bush War Recon (Woodland)", description: "Dense bush, trees, hidden trenches, natural cover.",
      rules: ["Stealth kills worth double.", "Hit = go down, must be revived in 3 mins or bleed out.", "Setup Tip: Bury comms boxes / maps for recon targets", "Setup Tip: Ghillie suits encouraged"],
      xpActions: [ { action: "Undetected recon", value: 100 }, { action: "Revive under fire", value: 50 } ]
    },
];

const ConfigCard = ({ children, className }: { children: React.ReactNode, className?: string }) => (
    <Card className={`border-destructive/30 lg:col-span-1 overflow-hidden relative ${className}`}>
        <div className="relative z-20 h-full flex flex-col">
            {children}
        </div>
    </Card>
);

export default function AdminDashboardPage() {
  const [missions, setMissions] = React.useState<Mission[]>(mockMissions);
  const [players, setPlayers] = React.useState<Player[]>(mockPlayers);
  const [missionTypes, setMissionTypes] = React.useState<MissionType[]>(mockMissionTypes);
  const [missionThemes, setMissionThemes] = React.useState<Theme[]>(mockMissionThemes);
  const [locations, setLocations] = React.useState<LocationType[]>(mockLocations);
  const [loading, setLoading] = React.useState(false); // No real loading anymore

  // In a real app with a backend, you'd fetch data here.
  // Since we're static, we just use the imported mock data.
  // The useEffect is no longer needed for data fetching.

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
        <p className="ml-4">Loading Command Center...</p>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-background text-foreground p-4 md:p-8">
        <header className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <ShieldAlert className="h-8 w-8 text-destructive" />
            <h1 className="font-headline text-2xl md:text-4xl font-bold tracking-wider">
              ADMIN COMMAND
            </h1>
          </div>
          <div className="w-1/3">
            <RealTimeFeed />
          </div>
        </header>

        <main>
          <Tabs defaultValue="missions">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="missions">Manage Missions</TabsTrigger>
              <TabsTrigger value="logs">Player Logs</TabsTrigger>
              <TabsTrigger value="promotions">Rank Promotions</TabsTrigger>
              <TabsTrigger value="config">Configuration</TabsTrigger>
            </TabsList>
            <TabsContent value="missions" className="mt-6">
              <ManageMissions 
                missions={missions}
                missionTypes={missionTypes} 
                missionThemes={missionThemes}
                locations={locations.map(l => l.name)}
                // This would be a database update in a real app
                onMissionAdded={(newMission) => setMissions(prev => [...prev, newMission])}
                onMissionDeleted={(missionId) => setMissions(prev => prev.filter(m => m.id !== missionId))}
              />
            </TabsContent>
            <TabsContent value="logs" className="mt-6">
              <PlayerLogs 
                players={players}
                onPlayerSuspended={(playerId) => setPlayers(prev => prev.map(p => p.id === playerId ? {...p, status: 'suspended'} : p))}
              />
            </TabsContent>
            <TabsContent value="promotions" className="mt-6">
              <RankPromotions 
                players={players} 
                onPlayerPromoted={(playerId, newRank) => setPlayers(prev => prev.map(p => p.id === playerId ? {...p, rank: newRank} : p))}
              />
            </TabsContent>
            <TabsContent value="config" className="mt-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <ConfigCard>
                      <ManageMissionTypes
                        missionTypes={missionTypes}
                      />
                  </ConfigCard>
                  <ConfigCard>
                      <ManageMissionThemes
                        missionThemes={missionThemes}
                      />
                  </ConfigCard>
                  <ConfigCard>
                      <ManageLocations locations={locations} />
                  </ConfigCard>
              </div>
            </TabsContent>
          </Tabs>
        </main>
    </div>
  );
}
