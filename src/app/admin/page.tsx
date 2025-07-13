
"use client";

import * as React from "react";
import Image from "next/image";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ManageMissions } from "@/components/admin/manage-missions";
import { PlayerLogs } from "@/components/admin/player-logs";
import { RankPromotions } from "@/components/admin/rank-promotions";
import { RealTimeFeed } from "@/components/admin/real-time-feed";
import { ManageMissionTypes, MissionType, Theme } from "@/components/admin/manage-mission-types";
import { ManageMissionThemes } from "@/components/admin/manage-mission-themes";
import { ManageLocations } from "@/components/admin/manage-locations";
import { ShieldAlert } from "lucide-react";
import type { Mission } from "@/lib/mock-data";
import { Card } from "@/components/ui/card";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { missions as initialMissions } from "@/lib/mock-data";

export type LocationType = {
  id: string;
  name: string;
  address: string;
  mapUrl?: string;
  imageUrl?: string;
};

const ConfigCard = ({ children, imageUrl, className }: { children: React.ReactNode, imageUrl: string, className?: string }) => (
    <Card className={`border-destructive/30 lg:col-span-1 overflow-hidden relative ${className}`}>
        <div className="absolute inset-0 z-0">
            <div 
                className="h-full w-full bg-cover bg-center bg-no-repeat animate-bg-pan-zoom" 
                style={{ backgroundImage: `url(${imageUrl})` }}
            />
        </div>
        <div className="absolute inset-0 bg-card/80 backdrop-blur-sm z-10" />
        <div className="relative z-20 h-full flex flex-col">
            {children}
        </div>
    </Card>
);


export default function AdminDashboardPage() {
  const [missions, setMissions] = useLocalStorage<Mission[]>("missions", initialMissions);

  const [missionTypes, setMissionTypes] = useLocalStorage<MissionType[]>('missionTypes', [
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
  const [missionThemes, setMissionThemes] = useLocalStorage<Theme[]>('missionThemes', [
    {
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
    {
      name: "Heist & Extraction",
      description: "Bank-themed tents, \"vaults\", cashbags, armed guards.",
      rules: [
        "Attackers steal cash bags.",
        "Guards get no respawns.",
        "Setup Tip: Print fake currency",
        "Setup Tip: Use foam bars, gold spray-painted bricks",
      ],
      xpActions: [
        { action: "Loot bag extracted", value: 250 },
        { action: "Vault defense MVP", value: 150 }
      ]
    },
    {
      name: "Fallout Zone",
      description: "Post-nuclear disaster area with radiation zones (marked with red/yellow tape), “gas zones”.",
      rules: [
        "O2 tokens (cards) must be used every 5 mins or you're out.",
        "Rad zones require masks.",
        "Setup Tip: Use warning signs, prop drums",
        "Setup Tip: O2 tokens handed out at start (max 5)",
      ],
      xpActions: [
        { action: "Surviving entire round with O2 intact", value: 200 },
        { action: "Rad zone passed", value: 100 }
      ]
    },
    {
      name: "Spy Hunt",
      description: "One player on each team is a double agent.",
      rules: [
        "Spies sabotage objectives from inside.",
        "Team must identify and \"vote out\" or eliminate spy.",
        "Setup Tip: Secret roles on cards, 5 mins before game start",
        "Setup Tip: No radios (spy realism)",
      ],
      xpActions: [
        { action: "Uncovering enemy spy", value: 300 },
        { action: "Spy completes mission", value: 200 }
      ]
    },
    {
      name: "Data Uplink (Tech Warfare)",
      description: "Laptops, USB props, satellite dishes, comms gear.",
      rules: [
        "Upload “intel” by reaching uplink stations and scanning data.",
        "Must hold for 60 seconds.",
        "Setup Tip: QR codes on fake laptops",
        "Setup Tip: USB sticks as physical props",
      ],
      xpActions: [
        { action: "Per upload", value: 150 },
        { action: "Per defended station", value: 50 }
      ]
    },
    {
      name: "Bomb Run",
      description: "Tactical environment with bomb crates, alarms, LED timers.",
      rules: [
        "One active bomb carried across field.",
        "10-minute fuse timer.",
        "Setup Tip: Real bomb prop with loud beep/light",
        "Setup Tip: Detonation zone well-marked",
      ],
      xpActions: [
        { action: "Successful detonation", value: 200 },
        { action: "Defusing under pressure", value: 100 }
      ]
    },
    {
      name: "Hostage Rescue",
      description: "One room with a “VIP” (staff or player), ropes or cuffs.",
      rules: [
        "Rescuers must breach, disarm guards, and extract hostage.",
        "Hostage must survive.",
        "Setup Tip: Hostage wears blue/white tape",
        "Setup Tip: Entryway with breachable barrier",
      ],
      xpActions: [
        { action: "Live hostage return", value: 250 },
        { action: "Guard eliminated", value: 75 }
      ]
    },
    {
      name: "VIP Escort",
      description: "Single unarmed VIP escorted across hostile territory.",
      rules: [
        "No full-auto; protect VIP for 10 minutes.",
        "Respawn once per team.",
        "Setup Tip: Clearly mark VIP (red cap or vest)",
        "Setup Tip: Enemy has suppressed weapon bonus",
      ],
      xpActions: [
        { action: "Successful escort", value: 300 },
        { action: "VIP survival", value: 150 }
      ]
    },
    {
      name: "Kill Confirmed",
      description: "Fast-paced skirmish with dog tags/cards dropped on death.",
      rules: [
        "Kills only count if tags collected.",
        "Reviving removes tag.",
        "Setup Tip: Use laminated cards or rubber dog tags",
        "Setup Tip: Quick match: 10 min rounds",
      ],
      xpActions: [
        { action: "Confirmed tag", value: 50 },
        { action: "Preventing tag pickup", value: 25 }
      ]
    },
  ]);
  const [locations, setLocations] = useLocalStorage<LocationType[]>('locations', [
      { id: "loc-1", name: "Blackwood Forest", address: "123 Forest Drive", imageUrl: "https://placehold.co/600x400.png", mapUrl: "https://maps.app.goo.gl/" },
      { id: "loc-2", name: "Delta Industrial Park", address: "456 Industrial Ave", imageUrl: "https://placehold.co/600x400.png" },
      { id: "loc-3", name: "Aridian Wastes", address: "789 Desert Road", imageUrl: "https://placehold.co/600x400.png" },
  ]);

  return (
    <div className="relative min-h-screen bg-background text-foreground">
      <div className="absolute inset-0 z-0">
         <Image
            src="https://iili.io/FVxZKhP.jpg"
            alt="Tactical airsoft player"
            data-ai-hint="airsoft player"
            layout="fill"
            objectFit="cover"
            className="opacity-20"
          />
         <div 
            className="absolute inset-0 h-full w-full animate-move-fog"
            style={{
              backgroundImage: 'url(https://iili.io/FVxPqut.jpg)',
              backgroundRepeat: 'repeat',
              backgroundSize: 'cover',
              opacity: 0.1,
            }}
          />
          <div className="absolute inset-0 bg-background/80" />
      </div>
      <div className="relative z-10 p-4 md:p-8">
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
                setMissions={setMissions}
                missionTypes={missionTypes} 
                missionThemes={missionThemes}
                locations={locations.map(l => l.name)}
              />
            </TabsContent>
            <TabsContent value="logs" className="mt-6">
              <PlayerLogs 
                missions={missions}
                missionTypes={missionTypes}
                missionThemes={missionThemes}
              />
            </TabsContent>
            <TabsContent value="promotions" className="mt-6">
              <RankPromotions />
            </TabsContent>
            <TabsContent value="config" className="mt-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <ConfigCard imageUrl="https://iili.io/FVxPf9I.jpg">
                      <ManageMissionTypes
                      missionTypes={missionTypes}
                      setMissionTypes={setMissionTypes}
                      />
                  </ConfigCard>
                  <ConfigCard imageUrl="https://iili.io/FVxPqut.jpg">
                      <ManageMissionThemes
                      missionThemes={missionThemes}
                      setMissionThemes={setMissionThemes}
                      />
                  </ConfigCard>
                  <ConfigCard imageUrl="https://iili.io/FVxDmBt.png">
                      <ManageLocations locations={locations} setLocations={setLocations} />
                  </ConfigCard>
              </div>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}

    
