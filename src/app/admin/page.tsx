
"use client";

import * as React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ManageMissions } from "@/components/admin/manage-missions";
import { PlayerLogs } from "@/components/admin/player-logs";
import { RankPromotions } from "@/components/admin/rank-promotions";
import { RealTimeFeed } from "@/components/admin/real-time-feed";
import { ManageConfiguration, MissionType, Theme } from "@/components/admin/manage-configuration";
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
  const [missionThemes, setMissionThemes] = React.useState<Theme[]>([
    {
      name: "Urban Raid",
      description: "Atmosphere: Concrete buildings, tight corridors, plywood \"rooms\", urban props (cars, barrels).\n\nRules:\n- No full-auto indoors.\n- Grenades & smokes allowed.\n- 3-minute respawn waves.\n\nXP:\n+50 XP per confirmed kill inside building\n+100 XP for room clear leader\n\nSetup Tips:\n- Use spray-painted “breach doors”\n- Set up upstairs sniper windows (ladders/crates)",
    },
    {
      name: "Bush War Recon (Woodland)",
      description: "Atmosphere: Dense bush, trees, hidden trenches, natural cover.\n\nRules:\n- Stealth kills worth double.\n- Hit = go down, must be revived in 3 mins or bleed out.\n\nXP:\n+100 XP for undetected recon\n+50 XP for revive under fire\n\nSetup Tips:\n- Bury comms boxes / maps for recon targets\n- Ghillie suits encouraged",
    },
    {
      name: "Heist & Extraction",
      description: "Atmosphere: Bank-themed tents, \"vaults\", cashbags, armed guards.\n\nRules:\n- Attackers steal cash bags.\n- Guards get no respawns.\n\nXP:\n+250 XP per loot bag extracted\n+150 XP for vault defense MVP\n\nSetup Tips:\n- Print fake currency\n- Use foam bars, gold spray-painted bricks",
    },
    {
      name: "Fallout Zone",
      description: "Atmosphere: Post-nuclear disaster area with radiation zones (marked with red/yellow tape), “gas zones”.\n\nRules:\n- O2 tokens (cards) must be used every 5 mins or you're out.\n- Rad zones require masks.\n\nXP:\n+200 XP for surviving entire round with O2 intact\n+100 XP per rad zone passed\n\nSetup Tips:\n- Use warning signs, prop drums\n- O2 tokens handed out at start (max 5)",
    },
    {
      name: "Spy Hunt",
      description: "Atmosphere: One player on each team is a double agent.\n\nRules:\n- Spies sabotage objectives from inside.\n- Team must identify and \"vote out\" or eliminate spy.\n\nXP:\n+300 XP for uncovering enemy spy\n+200 XP if spy completes mission\n\nSetup Tips:\n- Secret roles on cards, 5 mins before game start\n- No radios (spy realism)",
    },
    {
      name: "Data Uplink (Tech Warfare)",
      description: "Atmosphere: Laptops, USB props, satellite dishes, comms gear.\n\nRules:\n- Upload “intel” by reaching uplink stations and scanning data.\n- Must hold for 60 seconds.\n\nXP:\n+150 XP per upload\n+50 XP per defended station\n\nSetup Tips:\n- QR codes on fake laptops\n- USB sticks as physical props",
    },
    {
      name: "Bomb Run",
      description: "Atmosphere: Tactical environment with bomb crates, alarms, LED timers.\n\nRules:\n- One active bomb carried across field.\n- 10-minute fuse timer.\n\nXP:\n+200 XP for successful detonation\n+100 XP for defusing under pressure\n\nSetup Tips:\n- Real bomb prop with loud beep/light\n- Detonation zone well-marked",
    },
    {
      name: "Hostage Rescue",
      description: "Atmosphere: One room with a “VIP” (staff or player), ropes or cuffs.\n\nRules:\n- Rescuers must breach, disarm guards, and extract hostage.\n- Hostage must survive.\n\nXP:\n+250 XP for live hostage return\n+75 XP per guard eliminated\n\nSetup Tips:\n- Hostage wears blue/white tape\n- Entryway with breachable barrier",
    },
    {
      name: "VIP Escort",
      description: "Atmosphere: Single unarmed VIP escorted across hostile territory.\n\nRules:\n- No full-auto; protect VIP for 10 minutes.\n- Respawn once per team.\n\nXP:\n+300 XP for successful escort\n+150 XP for VIP survival\n\nSetup Tips:\n- Clearly mark VIP (red cap or vest)\n- Enemy has suppressed weapon bonus",
    },
    {
      name: "Kill Confirmed",
      description: "Atmosphere: Fast-paced skirmish with dog tags/cards dropped on death.\n\nRules:\n- Kills only count if tags collected.\n- Reviving removes tag.\n\nXP:\n+50 XP per confirmed tag\n+25 XP for preventing tag pickup\n\nSetup Tips:\n- Use laminated cards or rubber dog tags\n- Quick match: 10 min rounds",
    },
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
            <ManageMissions missionTypes={missionTypes.map(t => t.name)} missionThemes={missionThemes.map(t => t.name)} />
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
