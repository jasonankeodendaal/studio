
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
    {
      name: "Domination",
      description: "Control 3 strategic zones (A, B, C).",
      rules: [
        "Respawns every 1 minute.",
        "Must control zones for points to tick."
      ],
      xpActions: [
        { action: "Capturing Point", value: 100 },
        { action: "Holding Point (per minute)", value: 25 },
        { action: "Zone Defense Kill", value: 40 },
        { action: "Neutralizing Enemy Point", value: 50 },
      ],
    },
    {
      name: "Elimination (Team Deathmatch)",
      description: "Classic all-out team vs team.",
      rules: [
        "Set kill cap (e.g., 50 kills or 10 minutes).",
        "Unlimited respawns."
      ],
      xpActions: [
        { action: "Kill", value: 50 },
        { action: "Revive Ally (if allowed)", value: 25 },
        { action: "Assist Kill", value: 20 },
        { action: "MVP (most kills)", value: 200 },
      ],
    },
    {
      name: "Sabotage",
      description: "One bomb, both teams try to plant it at enemy site.",
      rules: [
        "Bomb starts neutral.",
        "Respawns every 2 minutes."
      ],
      xpActions: [
        { action: "Carrying Bomb to Site", value: 75 },
        { action: "Successful Bomb Detonation", value: 300 },
        { action: "Defusing Bomb", value: 250 },
        { action: "Kill During Bomb Transport", value: 40 },
      ],
    },
    {
      name: "Intel Recovery (Scavenger Hunt)",
      description: "Teams collect “intel briefcases” scattered across the field.",
      rules: [
        "Each briefcase = point; secure to base.",
        "Respawn in 90s waves."
      ],
      xpActions: [
        { action: "Intel Secured", value: 100 },
        { action: "Intercepted Intel Carrier", value: 75 },
        { action: "Base Defender Kill", value: 40 },
      ],
    },
    {
      name: "VIP Escort",
      description: "Protect a single unarmed VIP to extraction.",
      rules: [
        "VIP has no gun; wears vest or armband.",
        "Only one respawn per player."
      ],
      xpActions: [
        { action: "Escorting VIP to Zone", value: 300 },
        { action: "Killing VIP", value: 150 },
        { action: "Bodyguard Kills (within 10m)", value: 50 },
        { action: "Downed Escort Team", value: 100 },
      ],
    },
    {
      name: "Stronghold Siege",
      description: "One team defends a building, the other assaults it.",
      rules: [
        "Defense: limited ammo + fortified position.",
        "Attack: respawn every 2 minutes."
      ],
      xpActions: [
        { action: "Entering Stronghold", value: 75 },
        { action: "Breach Door/Window", value: 50 },
        { action: "Defender Kill", value: 40 },
        { action: "Holding Stronghold till end", value: 150 },
      ],
    },
    {
      name: "Bounty Hunt",
      description: "Hunt and eliminate marked enemy player (rotates every 2 min).",
      rules: [
        "Marked player wears a band or prop.",
        "Both teams have rotating targets."
      ],
      xpActions: [
        { action: "Kill Bounty", value: 250 },
        { action: "Survive as Target", value: 150 },
        { action: "Kill During Bounty Chase", value: 50 },
        { action: "Complete 3 Bounties", value: 100 },
      ],
    },
    {
      name: "Rescue Mission",
      description: "Hostages (AI or players) are rescued from enemy base.",
      rules: [
        "One hostage = one point.",
        'If hostage is "killed", point is lost.'
      ],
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
      description: "Atmosphere: Concrete buildings, tight corridors, plywood \"rooms\", urban props (cars, barrels).\n\nRules:\n- No full-auto indoors.\n- Grenades & smokes allowed.\n- 3-minute respawn waves.",
      xpActions: [
        { action: "Confirmed kill inside building", value: 50},
        { action: "Room clear leader", value: 100}
      ]
    },
    {
      name: "Bush War Recon (Woodland)",
      description: "Atmosphere: Dense bush, trees, hidden trenches, natural cover.\n\nRules:\n- Stealth kills worth double.\n- Hit = go down, must be revived in 3 mins or bleed out.",
      xpActions: [
        { action: "Undetected recon", value: 100},
        { action: "Revive under fire", value: 50}
      ]
    },
    {
      name: "Heist & Extraction",
      description: "Atmosphere: Bank-themed tents, \"vaults\", cashbags, armed guards.\n\nRules:\n- Attackers steal cash bags.\n- Guards get no respawns.",
      xpActions: [
        { action: "Loot bag extracted", value: 250},
        { action: "Vault defense MVP", value: 150}
      ]
    },
    {
      name: "Fallout Zone",
      description: "Atmosphere: Post-nuclear disaster area with radiation zones (marked with red/yellow tape), “gas zones”.\n\nRules:\n- O2 tokens (cards) must be used every 5 mins or you're out.\n- Rad zones require masks.",
      xpActions: [
        { action: "Surviving entire round with O2 intact", value: 200},
        { action: "Rad zone passed", value: 100}
      ]
    },
    {
      name: "Spy Hunt",
      description: "Atmosphere: One player on each team is a double agent.\n\nRules:\n- Spies sabotage objectives from inside.\n- Team must identify and \"vote out\" or eliminate spy.",
      xpActions: [
        { action: "Uncovering enemy spy", value: 300},
        { action: "Spy completes mission", value: 200}
      ]
    },
    {
      name: "Data Uplink (Tech Warfare)",
      description: "Atmosphere: Laptops, USB props, satellite dishes, comms gear.\n\nRules:\n- Upload “intel” by reaching uplink stations and scanning data.\n- Must hold for 60 seconds.",
      xpActions: [
        { action: "Per upload", value: 150},
        { action: "Per defended station", value: 50}
      ]
    },
    {
      name: "Bomb Run",
      description: "Atmosphere: Tactical environment with bomb crates, alarms, LED timers.\n\nRules:\n- One active bomb carried across field.\n- 10-minute fuse timer.",
      xpActions: [
        { action: "Successful detonation", value: 200},
        { action: "Defusing under pressure", value: 100}
      ]
    },
    {
      name: "Hostage Rescue",
      description: "Atmosphere: One room with a “VIP” (staff or player), ropes or cuffs.\n\nRules:\n- Rescuers must breach, disarm guards, and extract hostage.\n- Hostage must survive.",
      xpActions: [
        { action: "Live hostage return", value: 250},
        { action: "Guard eliminated", value: 75}
      ]
    },
    {
      name: "VIP Escort",
      description: "Atmosphere: Single unarmed VIP escorted across hostile territory.\n\nRules:\n- No full-auto; protect VIP for 10 minutes.\n- Respawn once per team.",
      xpActions: [
        { action: "Successful escort", value: 300},
        { action: "VIP survival", value: 150}
      ]
    },
    {
      name: "Kill Confirmed",
      description: "Atmosphere: Fast-paced skirmish with dog tags/cards dropped on death.\n\nRules:\n- Kills only count if tags collected.\n- Reviving removes tag.",
      xpActions: [
        { action: "Confirmed tag", value: 50},
        { action: "Preventing tag pickup", value: 25}
      ]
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
