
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
      rules: "Classic tactical mission—Team A plants a bomb, Team B defends.\n\nRules:\n- One life per round.\n- Team A must plant and detonate the bomb.\n- Team B defuses or eliminates all attackers.",
      xpActions: [
        { action: "Planting Bomb", value: 100 },
        { action: "Bomb Detonation", value: 250 },
        { action: "Defusing Bomb", value: 200 },
        { action: "Kill", value: 50 },
        { action: "Survived Round", value: 50 },
      ],
    },
    {
      name: "Capture the Flag",
      rules: "Steal the enemy flag and return it to your base.\n\nRules:\n- Respawn allowed every 1–2 minutes.\n- You must hold the flag for 30 seconds before capture is counted.",
      xpActions: [
        { action: "Capturing Flag", value: 300 },
        { action: "Returning Flag", value: 150 },
        { action: "Flag Carrier Elimination", value: 75 },
        { action: "Flag Defense Kill", value: 50 },
      ],
    },
    {
      name: "Domination",
      rules: "Control 3 strategic zones (A, B, C).\n\nRules:\n- Respawns every 1 minute.\n- Must control zones for points to tick.",
      xpActions: [
        { action: "Capturing Point", value: 100 },
        { action: "Holding Point (per minute)", value: 25 },
        { action: "Zone Defense Kill", value: 40 },
        { action: "Neutralizing Enemy Point", value: 50 },
      ],
    },
    {
      name: "Elimination (Team Deathmatch)",
      rules: "Classic all-out team vs team.\n\nRules:\n- Set kill cap (e.g., 50 kills or 10 minutes).\n- Unlimited respawns.",
      xpActions: [
        { action: "Kill", value: 50 },
        { action: "Revive Ally (if allowed)", value: 25 },
        { action: "Assist Kill", value: 20 },
        { action: "MVP (most kills)", value: 200 },
      ],
    },
    {
      name: "Sabotage",
      rules: "One bomb, both teams try to plant it at enemy site.\n\nRules:\n- Bomb starts neutral.\n- Respawns every 2 minutes.",
      xpActions: [
        { action: "Carrying Bomb to Site", value: 75 },
        { action: "Successful Bomb Detonation", value: 300 },
        { action: "Defusing Bomb", value: 250 },
        { action: "Kill During Bomb Transport", value: 40 },
      ],
    },
    {
      name: "Intel Recovery (Scavenger Hunt)",
      rules: "Teams collect “intel briefcases” scattered across the field.\n\nRules:\n- Each briefcase = point; secure to base.\n- Respawn in 90s waves.",
      xpActions: [
        { action: "Intel Secured", value: 100 },
        { action: "Intercepted Intel Carrier", value: 75 },
        { action: "Base Defender Kill", value: 40 },
      ],
    },
    {
      name: "VIP Escort",
      rules: "Protect a single unarmed VIP to extraction.\n\nRules:\n- VIP has no gun; wears vest or armband.\n- Only one respawn per player.",
      xpActions: [
        { action: "Escorting VIP to Zone", value: 300 },
        { action: "Killing VIP", value: 150 },
        { action: "Bodyguard Kills (within 10m)", value: 50 },
        { action: "Downed Escort Team", value: 100 },
      ],
    },
    {
      name: "Stronghold Siege",
      rules: "One team defends a building, the other assaults it.\n\nRules:\n- Defense: limited ammo + fortified position.\n- Attack: respawn every 2 minutes.",
      xpActions: [
        { action: "Entering Stronghold", value: 75 },
        { action: "Breach Door/Window", value: 50 },
        { action: "Defender Kill", value: 40 },
        { action: "Holding Stronghold till end", value: 150 },
      ],
    },
    {
      name: "Bounty Hunt",
      rules: "Hunt and eliminate marked enemy player (rotates every 2 min).\n\nRules:\n- Marked player wears a band or prop.\n- Both teams have rotating targets.",
      xpActions: [
        { action: "Kill Bounty", value: 250 },
        { action: "Survive as Target", value: 150 },
        { action: "Kill During Bounty Chase", value: 50 },
        { action: "Complete 3 Bounties", value: 100 },
      ],
    },
    {
      name: "Rescue Mission",
      rules: "Hostages (AI or players) are rescued from enemy base.\n\nRules:\n- One hostage = one point.\n- If hostage is \"killed\", point is lost.",
      xpActions: [
        { action: "Hostage Extraction", value: 200 },
        { action: "No-Death Rescue Bonus", value: 150 },
        { action: "Eliminating Hostage Guard", value: 50 },
        { action: "Escort Kill (near hostage)", value: 40 },
      ],
    }
  ]);
  const [missionThemes, setMissionThemes] = React.useState([
    "Urban Raid",
    "Bush War Recon (Woodland)",
    "Heist & Extraction",
    "Fallout Zone",
    "Spy Hunt",
    "Data Uplink (Tech Warfare)",
    "Bomb Run",
    "Hostage Rescue",
    "VIP Escort",
    "Kill Confirmed"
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
