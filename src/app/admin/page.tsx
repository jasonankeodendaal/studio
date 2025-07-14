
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
import { IconMarquee } from "@/components/icon-marquee";
import { RealTimeFeed } from "@/components/admin/real-time-feed";
import { collection, onSnapshot, query } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { addMission, deleteMission, promotePlayer, suspendPlayer, saveCommandersLog, getCommandersLog } from "@/services/missionService";
import { addLocation, deleteLocation, addMissionType, deleteMissionType, addMissionTheme, deleteMissionTheme } from "@/services/configService";
import { useToast } from "@/hooks/use-toast";
import { CommandersLog } from "@/components/admin/commanders-log";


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
  const { toast } = useToast();
  
  const [missions, setMissions] = React.useState<Mission[]>([]);
  const [players, setPlayers] = React.useState<Player[]>([]);
  const [missionTypes, setMissionTypes] = React.useState<MissionType[]>([]);
  const [missionThemes, setMissionThemes] = React.useState<Theme[]>([]);
  const [locations, setLocations] = React.useState<LocationType[]>([]);
  const [commandersLog, setCommandersLog] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(true);
  
  React.useEffect(() => {
    const collections = [
      { name: "missions", setter: setMissions },
      { name: "players", setter: setPlayers },
      { name: "missionTypes", setter: setMissionTypes },
      { name: "missionThemes", setter: setMissionThemes },
      { name: "locations", setter: setLocations },
    ];

    let initialLoads = collections.length;

    const unsubscribes = collections.map(({ name, setter }) => {
      const q = query(collection(db, name));
      return onSnapshot(q, (querySnapshot) => {
        const items = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
        setter(items);
        if (initialLoads > 0) {
          initialLoads--;
          if (initialLoads === 0) {
            setIsLoading(false);
          }
        }
      });
    });
    
    getCommandersLog().then(setCommandersLog);

    return () => unsubscribes.forEach(unsub => unsub());
  }, []);

  const handleAddMission = async (newMission: Omit<Mission, 'id'>) => {
    try {
      await addMission(newMission);
      toast({ title: "Mission Created!", description: `Operation ${newMission.name} has been created.` });
    } catch (error) {
      toast({ variant: "destructive", title: "Operation Failed", description: `An error occurred while creating the mission.` });
    }
  };
  
  const handleDeleteMission = async (missionId: string) => {
    try {
      await deleteMission(missionId);
      toast({ title: "Mission Deleted", variant: "destructive" });
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to delete mission." });
    }
  };
  
  const handlePromotePlayer = async (playerId: string, newRank: string) => {
     try {
      await promotePlayer(playerId, newRank);
      const player = players.find(p => p.id === playerId);
      toast({ title: "Player Promoted!", description: `${player?.codename} promoted to ${newRank}.` });
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to promote player." });
    }
  };
  
  const handleSuspendPlayer = async (playerId: string) => {
    try {
      await suspendPlayer(playerId);
      toast({ title: "Player Suspended", variant: "destructive" });
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to suspend player." });
    }
  };

  const handleAddMissionType = async (newType: Omit<MissionType, 'id'>) => {
    try {
      await addMissionType(newType);
      toast({ title: "Mission Type Added" });
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to add Mission Type." });
    }
  };
  
  const handleDeleteMissionType = async (typeId: string) => {
     try {
      await deleteMissionType(typeId);
      toast({ title: "Mission Type Deleted", variant: "destructive" });
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to delete Mission Type." });
    }
  };
  
  const handleAddMissionTheme = async (newTheme: Omit<Theme, 'id'>) => {
    try {
      await addMissionTheme(newTheme);
      toast({ title: "Mission Theme Added" });
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to add Mission Theme." });
    }
  };

  const handleDeleteMissionTheme = async (themeId: string) => {
    try {
      await deleteMissionTheme(themeId);
      toast({ title: "Mission Theme Deleted", variant: "destructive" });
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to delete Mission Theme." });
    }
  };
  
  const handleAddLocation = async (newLocation: Omit<LocationType, 'id'>) => {
    try {
      await addLocation(newLocation);
      toast({ title: "Location Added" });
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to add location." });
    }
  };
  
  const handleDeleteLocation = async (locationId: string) => {
     try {
      await deleteLocation(locationId);
      toast({ title: "Location Deleted", variant: "destructive" });
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to delete location." });
    }
  };

  const handleSaveLog = async (notes: string) => {
    try {
        await saveCommandersLog(notes);
        setCommandersLog(notes);
        toast({ title: "Commander's Log Saved" });
    } catch (error) {
        toast({ variant: "destructive", title: "Failed to save log." });
    }
  };


  if (isLoading) {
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
             <div className="w-full md:w-1/3 grid grid-cols-2 gap-2">
                <RealTimeFeed />
                <CommandersLog initialNotes={commandersLog} onSave={handleSaveLog} />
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

    