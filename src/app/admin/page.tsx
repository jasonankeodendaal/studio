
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
import { collection, onSnapshot, DocumentData } from "firebase/firestore";
import { db } from "@/lib/firebase/config";

export type LocationType = {
  id: string;
  name: string;
  address: string;
  mapUrl?: string;
  imageUrl?: string;
};

const ConfigCard = ({ children, className }: { children: React.ReactNode, className?: string }) => (
    <Card className={`border-destructive/30 lg:col-span-1 overflow-hidden relative ${className}`}>
        <div className="relative z-20 h-full flex flex-col">
            {children}
        </div>
    </Card>
);

export default function AdminDashboardPage() {
  const [missions, setMissions] = React.useState<Mission[]>([]);
  const [players, setPlayers] = React.useState<Player[]>([]);
  const [missionTypes, setMissionTypes] = React.useState<MissionType[]>([]);
  const [missionThemes, setMissionThemes] = React.useState<Theme[]>([]);
  const [locations, setLocations] = React.useState<LocationType[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const collections = {
      missions: setMissions,
      players: setPlayers,
      missionTypes: setMissionTypes,
      missionThemes: setMissionThemes,
      locations: setLocations,
    };

    const unsubscribes = Object.entries(collections).map(([path, setter]) => {
      const collRef = collection(db, path);
      return onSnapshot(collRef, (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as DocumentData));
        setter(data as any);
      });
    });

    setLoading(false);

    return () => {
      unsubscribes.forEach(unsub => unsub());
    };
  }, []);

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
              />
            </TabsContent>
            <TabsContent value="logs" className="mt-6">
              <PlayerLogs 
                players={players}
              />
            </TabsContent>
            <TabsContent value="promotions" className="mt-6">
              <RankPromotions players={players} />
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
