
"use client";

import * as React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ManageMissions } from "@/components/admin/manage-missions";
import { PlayerLogs } from "@/components/admin/player-logs";
import { RankPromotions } from "@/components/admin/rank-promotions";
import { RealTimeFeed } from "@/components/admin/real-time-feed";
import { ManageConfiguration, MissionType } from "@/components/admin/manage-configuration";
import { ShieldAlert } from "lucide-react";

export default function AdminDashboardPage() {
  const [missionTypes, setMissionTypes] = React.useState<MissionType[]>([
    {
      name: "Assault",
      rules: "Attack and eliminate the opposing force or capture a specific objective. Respawns are limited."
    },
    {
      name: "Recon",
      rules: "Gather intelligence from designated points without being detected. Stealth and speed are key."
    },
    {
      name: "Domination",
      rules: "Control the majority of strategic points on the map for a set amount of time to win."
    },
    {
      name: "VIP Escort",
      rules: "One team must safely escort a designated player (VIP) to an extraction point, while the other team tries to eliminate the VIP."
    },
  ]);
  const [missionThemes, setMissionThemes] = React.useState([
    "Jungle Infiltration",
    "Urban Takedown",
    "Post-Apocalyptic",
    "Black Site Extraction",
  ]);

  return (
    <div className="min-h-screen bg-background text-foreground p-4 md:p-8">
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
            <ManageMissions missionTypes={missionTypes.map(t => t.name)} missionThemes={missionThemes} />
          </TabsContent>
          <TabsContent value="logs" className="mt-6">
            <PlayerLogs />
          </TabsContent>
          <TabsContent value="promotions" className="mt-6">
            <RankPromotions />
          </TabsContent>
          <TabsContent value="config" className="mt-6">
            <ManageConfiguration
              missionTypes={missionTypes}
              setMissionTypes={setMissionTypes}
              missionThemes={missionThemes}
              setMissionThemes={setMissionThemes}
            />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
