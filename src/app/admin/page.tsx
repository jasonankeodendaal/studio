
"use client";

import * as React from "react";
import { useRouter } from 'next/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ManageMissions } from "@/components/admin/manage-missions";
import { PlayerLogs } from "@/components/ui/player-logs";
import { RankPromotions } from "@/components/admin/rank-promotions";
import { ManageMissionTypes, MissionType, Theme } from "@/components/admin/manage-mission-types";
import { ManageMissionThemes } from "@/components/admin/manage-mission-themes";
import { ManageLocations } from "@/components/admin/manage-locations";
import { ShieldAlert, Loader2, LogOut } from "lucide-react";
import type { Mission, Player } from "@/lib/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { 
    missions as mockMissions, 
    players as mockPlayers,
    ranks as mockRanks
} from "@/lib/mock-data";
import { IconMarquee } from "@/components/icon-marquee";
import { RealTimeFeed } from "@/components/admin/real-time-feed";

const initialMissionTypes: MissionType[] = [
    {
      id: "search-destroy",
      name: "Search & Destroy",
      description: "Classic tactical mission—Team A plants a bomb, Team B defends.",
      rules: [
        "One life per round.",
        "Team A must plant and detonate the bomb.",
        "Team B defuses or eliminates all attackers."
      ],
      xpActions: [
        { action: "Planting Bomb", value: 100 },
        { action: "Bomb Detonation", value: 250 },
        { action: "Defusing Bomb", value: 200 },
        { action: "Kill", value: 50 },
        { action: "Survived Round", value: 50 },
      ],
    },
    {
      id: "capture-flag",
      name: "Capture the Flag",
      description: "Steal the enemy flag and return it to your base.",
      rules: [
        "Respawn allowed every 1–2 minutes.",
        "You must hold the flag for 30 seconds before capture is counted."
      ],
      xpActions: [
        { action: "Capturing Flag", value: 300 },
        { action: "Returning Flag", value: 150 },
        { action: "Flag Carrier Elimination", value: 75 },
        { action: "Flag Defense Kill", value: 50 },
      ],
    },
];

const initialMissionThemes: Theme[] = [
    {
      id: "urban-raid",
      name: "Urban Raid",
      description: "Concrete buildings, tight corridors, plywood \"rooms\", urban props (cars, barrels).",
      rules: [
        "No full-auto indoors.",
        "Grenades & smokes allowed.",
        "3-minute respawn waves.",
        "Setup Tip: Use spray-painted “breach doors”",
        "Setup Tip: Set up upstairs sniper windows (ladders/crates)",
      ],
      xpActions: [
        { action: "Confirmed kill inside building", value: 50 },
        { action: "Room clear leader", value: 100 }
      ]
    },
     {
      id: 'bush-war',
      name: "Bush War Recon (Woodland)",
      description: "Dense bush, trees, hidden trenches, natural cover.",
      rules: [
        "Stealth kills worth double.",
        "Hit = go down, must be revived in 3 mins or bleed out.",
        "Setup Tip: Bury comms boxes / maps for recon targets",
        "Setup Tip: Ghillie suits encouraged",
      ],
      xpActions: [
        { action: "Undetected recon", value: 100 },
        { action: "Revive under fire", value: 50 }
      ]
    },
];

const initialLocations = [
    { id: "loc-1", name: "Blackwood Forest", address: "123 Forest Drive", mapUrl: "https://maps.app.goo.gl/", imageUrl: "https://placehold.co/600x400/555555/ffffff.png?text=Forest" },
    { id: "loc-2", name: "Delta Industrial Park", address: "456 Industrial Ave", imageUrl: "https://placehold.co/600x400/555555/ffffff.png?text=Industrial" },
    { id: "loc-3", name: "Aridian Wastes", address: "789 Desert Road", imageUrl: "https://placehold.co/600x400/555555/ffffff.png?text=Desert" },
];


export type LocationType = {
  id: string;
  name: string;
  address: string;
  mapUrl?: string;
  imageUrl?: string;
};

const ConfigCard = ({ children, className }: { children: React.ReactNode, className?: string }) => (
    <Card className={`bg-black/50 backdrop-blur-sm border-white/20 lg:col-span-1 overflow-hidden relative ${className}`}>
        <div className="relative z-20 h-full flex flex-col">
            {children}
        </div>
    </Card>
);

export default function AdminDashboardPage() {
  const router = useRouter();
  const [missions, setMissions] = useLocalStorage<Mission[]>('missions', mockMissions);
  const [players, setPlayers] = useLocalStorage<Player[]>('players', mockPlayers);
  const [missionTypes, setMissionTypes] = useLocalStorage<MissionType[]>('missionTypes', initialMissionTypes);
  const [missionThemes, setMissionThemes] = useLocalStorage<Theme[]>('missionThemes', initialMissionThemes);
  const [locations, setLocations] = useLocalStorage<LocationType[]>('locations', initialLocations);
  const [isMounted, setIsMounted] = React.useState(false);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleAddMission = (newMission: Omit<Mission, 'id'>) => {
    const missionWithId = { ...newMission, id: `op-${Date.now()}` };
    setMissions(prev => [...prev, missionWithId]);
  };
  
  const handleDeleteMission = (missionId: string) => {
    setMissions(prev => prev.filter(m => m.id !== missionId));
  };
  
  const handlePromotePlayer = (playerId: string, newRank: string) => {
    setPlayers(prev => prev.map(p => p.id === playerId ? { ...p, rank: newRank } : p));
  };
  
  const handleSuspendPlayer = (playerId: string) => {
    setPlayers(prev => prev.map(p => p.id === playerId ? { ...p, status: 'suspended' } : p));
  };

  const handleAddMissionType = (newType: Omit<MissionType, 'id'>) => {
    setMissionTypes(prev => [...prev, { ...newType, id: `type-${Date.now()}` }]);
  };
  
  const handleDeleteMissionType = (typeId: string) => {
    setMissionTypes(prev => prev.filter(t => t.id !== typeId));
  };
  
  const handleAddMissionTheme = (newTheme: Omit<Theme, 'id'>) => {
    setMissionThemes(prev => [...prev, { ...newTheme, id: `theme-${Date.now()}` }]);
  };

  const handleDeleteMissionTheme = (themeId: string) => {
    setMissionThemes(prev => prev.filter(t => t.id !== themeId));
  };
  
  const handleAddLocation = (newLocation: Omit<LocationType, 'id'>) => {
    setLocations(prev => [...prev, { ...newLocation, id: `loc-${Date.now()}` }]);
  };
  
  const handleDeleteLocation = (locationId: string) => {
    setLocations(prev => prev.filter(l => l.id !== locationId));
  };


  if (!isMounted) {
    return (
        <div className="flex items-center justify-center min-h-screen">
            <Loader2 className="h-8 w-8 animate-spin" />
            <p className="ml-4">Loading Command Center Data...</p>
        </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-background text-foreground overflow-hidden">
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat bg-fixed"
        style={{ backgroundImage: "url('https://iili.io/FVlDXn9.png')" }}
      />
      <IconMarquee />
      <div className="absolute inset-0 bg-black/80" />
      <div className="relative z-10 p-4 md:p-8">
        <header className="mb-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="w-full flex justify-between items-start">
             <div>
                <Button variant="outline" size="sm" onClick={() => router.push('/')} className="mb-2">
                    <LogOut />
                    Logout
                </Button>
                <div className="flex items-center gap-4">
                  <ShieldAlert className="h-8 w-8 text-destructive" />
                  <h1 className="font-headline text-2xl md:text-4xl font-bold tracking-wider text-white">
                    ADMIN COMMAND
                  </h1>
                </div>
             </div>
             <div className="w-full md:w-1/3">
                <RealTimeFeed />
             </div>
          </div>
        </header>

        <main className="mt-4">
          <Tabs defaultValue="missions">
            <TabsList className="grid w-full grid-cols-4 bg-black/50 border border-white/20">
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
                onMissionAdd={handleAddMission}
                onMissionDelete={handleDeleteMission}
              />
            </TabsContent>
            <TabsContent value="logs" className="mt-6">
              <PlayerLogs 
                players={players}
                onSuspendPlayer={handleSuspendPlayer}
              />
            </TabsContent>
            <TabsContent value="promotions" className="mt-6">
              <RankPromotions 
                players={players} 
                onPromotePlayer={handlePromotePlayer}
              />
            </TabsContent>
            <TabsContent value="config" className="mt-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <ConfigCard>
                      <ManageMissionTypes
                        missionTypes={missionTypes}
                        onAdd={handleAddMissionType}
                        onDelete={handleDeleteMissionType}
                      />
                  </ConfigCard>
                  <ConfigCard>
                      <ManageMissionThemes
                        missionThemes={missionThemes}
                        onAdd={handleAddMissionTheme}
                        onDelete={handleDeleteMissionTheme}
                      />
                  </ConfigCard>
                  <ConfigCard>
                      <ManageLocations 
                        locations={locations}
                        onAdd={handleAddLocation}
                        onDelete={handleDeleteLocation}
                      />
                  </ConfigCard>
              </div>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}
