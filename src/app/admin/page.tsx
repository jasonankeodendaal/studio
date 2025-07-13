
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
      name: "Search & Destroy",
      rules: "Classic tactical mission—Team A plants a bomb, Team B defends.\n\nRules:\n- One life per round.\n- Team A must plant and detonate the bomb.\n- Team B defuses or eliminates all attackers.\n\nXP System:\n- Planting Bomb: +100 XP\n- Bomb Detonation: +250 XP\n- Defusing Bomb: +200 XP\n- Kill: +50 XP\n- Survived Round: +50 XP"
    },
    {
      name: "Capture the Flag",
      rules: "Steal the enemy flag and return it to your base.\n\nRules:\n- Respawn allowed every 1–2 minutes.\n- You must hold the flag for 30 seconds before capture is counted.\n\nXP System:\n- Capturing Flag: +300 XP\n- Returning Flag: +150 XP\n- Flag Carrier Elimination: +75 XP\n- Flag Defense Kill: +50 XP"
    },
    {
      name: "Domination",
      rules: "Control 3 strategic zones (A, B, C).\n\nRules:\n- Respawns every 1 minute.\n- Must control zones for points to tick.\n\nXP System:\n- Capturing Point: +100 XP\n- Holding Point (per minute): +25 XP\n- Zone Defense Kill: +40 XP\n- Neutralizing Enemy Point: +50 XP"
    },
    {
      name: "Elimination (Team Deathmatch)",
      rules: "Classic all-out team vs team.\n\nRules:\n- Set kill cap (e.g., 50 kills or 10 minutes).\n- Unlimited respawns.\n\nXP System:\n- Kill: +50 XP\n- Revive Ally (if allowed): +25 XP\n- Assist Kill: +20 XP\n- MVP (most kills): +200 XP bonus"
    },
    {
      name: "Sabotage",
      rules: "One bomb, both teams try to plant it at enemy site.\n\nRules:\n- Bomb starts neutral.\n- Respawns every 2 minutes.\n\nXP System:\n- Carrying Bomb to Site: +75 XP\n- Successful Bomb Detonation: +300 XP\n- Defusing Bomb: +250 XP\n- Kill During Bomb Transport: +40 XP"
    },
    {
      name: "Intel Recovery (Scavenger Hunt)",
      rules: "Teams collect “intel briefcases” scattered across the field.\n\nRules:\n- Each briefcase = point; secure to base.\n- Respawn in 90s waves.\n\nXP System:\n- Intel Secured: +100 XP\n- Intercepted Intel Carrier: +75 XP\n- Base Defender Kill: +40 XP"
    },
    {
      name: "VIP Escort",
      rules: "Protect a single unarmed VIP to extraction.\n\nRules:\n- VIP has no gun; wears vest or armband.\n- Only one respawn per player.\n\nXP System:\n- Escorting VIP to Zone: +300 XP\n- Killing VIP: +150 XP\n- Bodyguard Kills (within 10m): +50 XP\n- Downed Escort Team: +100 XP"
    },
    {
      name: "Stronghold Siege",
      rules: "One team defends a building, the other assaults it.\n\nRules:\n- Defense: limited ammo + fortified position.\n- Attack: respawn every 2 minutes.\n\nXP System:\n- Entering Stronghold: +75 XP\n- Breach Door/Window: +50 XP\n- Defender Kill: +40 XP\n- Holding Stronghold till end: +150 XP"
    },
    {
      name: "Bounty Hunt",
      rules: "Hunt and eliminate marked enemy player (rotates every 2 min).\n\nRules:\n- Marked player wears a band or prop.\n- Both teams have rotating targets.\n\nXP System:\n- Kill Bounty: +250 XP\n- Survive as Target: +150 XP\n- Kill During Bounty Chase: +50 XP\n- Complete 3 Bounties: +100 XP bonus"
    },
    {
      name: "Rescue Mission",
      rules: "Hostages (AI or players) are rescued from enemy base.\n\nRules:\n- One hostage = one point.\n- If hostage is \"killed\", point is lost.\n\nXP System:\n- Hostage Extraction: +200 XP\n- No-Death Rescue Bonus: +150 XP\n- Eliminating Hostage Guard: +50 XP\n- Escort Kill (near hostage): +40 XP"
    }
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
