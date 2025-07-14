
"use client";

import * as React from "react";
import { useRouter } from 'next/navigation';
import {
    Sidebar,
    SidebarContent,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
    SidebarInset,
    SidebarTrigger,
    SidebarFooter,
    SidebarProvider
} from "@/components/ui/sidebar";
import {
    FileCog,
    Home,
    LogOut,
    ShieldAlert,
    BarChart,
    ChevronUp,
    Users,
    ClipboardList,
} from "lucide-react";

import { ManageMissions } from "@/components/admin/manage-missions";
import { PlayerLogs } from "@/components/ui/player-logs";
import { RankPromotions } from "@/components/admin/rank-promotions";
import { ManageMissionTypes, MissionType, Theme } from "@/components/admin/manage-mission-types";
import { ManageMissionThemes } from "@/components/admin/manage-mission-themes";
import { ManageLocations } from "@/components/admin/manage-locations";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RealTimeFeed } from "@/components/ui/real-time-feed";
import {
    useData,
    addMission,
    deleteMission,
    promotePlayer,
    suspendPlayer,
    saveCommandersLog,
    addLocation,
    deleteLocation,
    addMissionType,
    deleteMissionType,
    addMissionTheme,
    deleteMissionTheme,
    addRequiredGearItem,
    deleteRequiredGearItem,
} from "@/services/localDataService";
import { useToast } from "@/hooks/use-toast";
import { CommandersLog } from "@/components/admin/commanders-log";
import { ManageRequiredGear } from "@/components/admin/manage-required-gear";
import type { Mission, Player, RequiredGearItem } from "@/lib/types";
import { MobileFooterNav } from "@/components/admin/mobile-footer-nav";
import { Loader2 } from "lucide-react";

export type LocationType = {
  id: string;
  name: string;
  address: string;
  mapUrl?: string;
  imageUrl?: string;
};

const ConfigCard = ({ children, className }: { children: React.ReactNode, className?: string }) => (
    <Card className={`bg-black/50 backdrop-blur-sm border-white/20 overflow-hidden relative ${className}`}>
        <div className="relative z-20 h-full flex flex-col">
            {children}
        </div>
    </Card>
);

const Section = ({ title, description, children }: { title: string, description: string, children: React.ReactNode }) => (
    <div id={title.toLowerCase().replace(/\s/g, '-')}>
        <header className="mb-4">
            <h2 className="text-2xl font-headline text-destructive">{title}</h2>
            <p className="text-muted-foreground">{description}</p>
        </header>
        {children}
    </div>
)


export default function AdminDashboardPage() {
  const router = useRouter();
  const { toast } = useToast();
  
  const { dataLoaded, missions, players, missionTypes, missionThemes, locations, commandersLog, requiredGearItems } = useData();
  const [logNotes, setLogNotes] = React.useState(commandersLog);
  
  React.useEffect(() => {
    setLogNotes(commandersLog);
  }, [commandersLog]);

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
    const player = players.find(p => p.id === playerId);
    if (!player) return;
    try {
      await suspendPlayer(playerId);
      toast({ title: "Player Suspended", description: `${player.codename} has been suspended.`, variant: "destructive" });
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

  const handleAddRequiredGear = async (newItem: Omit<RequiredGearItem, 'id'>) => {
    try {
      await addRequiredGearItem(newItem);
      toast({ title: "Gear Item Added" });
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to add gear item." });
    }
  };

  const handleDeleteRequiredGear = async (itemId: string) => {
     try {
      await deleteRequiredGearItem(itemId);
      toast({ title: "Gear Item Deleted", variant: "destructive" });
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to delete gear item." });
    }
  };

  const handleSaveLog = async (notes: string) => {
    try {
        await saveCommandersLog(notes);
        setLogNotes(notes);
        toast({ title: "Commander's Log Saved" });
    } catch (error) {
        toast({ variant: "destructive", title: "Failed to save log." });
    }
  };

  const sections = [
    { id: "missions", title: "Manage Missions", icon: ClipboardList },
    { id: "logs", title: "Player Logs", icon: Users },
    { id: "promotions", title: "Rank Promotions", icon: ChevronUp },
    { id: "config", title: "Configuration", icon: FileCog },
  ]
  const [activeSection, setActiveSection] = React.useState("missions");

   if (!dataLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin" />
        <p className="ml-2">Loading Command Center...</p>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="relative flex min-h-screen flex-col bg-background text-foreground">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat bg-fixed opacity-30"
          style={{ backgroundImage: "url('https://iili.io/FVlDXn9.png')" }}
          data-ai-hint="camo background"
        />
        <div className="absolute inset-0 bg-black/70" />

        <Sidebar>
            <SidebarHeader>
                 <div className="flex items-center gap-2">
                    <ShieldAlert className="h-6 w-6 text-destructive" />
                    <h1 className="font-headline text-lg font-bold tracking-wider text-white">
                        ADMIN COMMAND
                    </h1>
                </div>
            </SidebarHeader>
            <SidebarContent>
                <SidebarMenu>
                    {sections.map(section => (
                         <SidebarMenuItem key={section.id}>
                            <SidebarMenuButton
                                onClick={() => setActiveSection(section.id)}
                                isActive={activeSection === section.id}
                                asChild
                            >
                                <a href={`#${section.id}`}>
                                    <section.icon />
                                    {section.title}
                                </a>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    ))}
                </SidebarMenu>
            </SidebarContent>
             <SidebarFooter>
                <SidebarMenu>
                     <SidebarMenuItem>
                        <SidebarMenuButton onClick={() => router.push('/')}>
                           <LogOut />
                           Logout
                        </SidebarMenuButton>
                     </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
        </Sidebar>

        <div className="flex flex-1 md:overflow-hidden">
            <SidebarInset className="flex-1 overflow-auto pb-20 md:pb-0">
                <main className="p-4 md:p-8 space-y-8">
                     <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                        <div>
                            <h1 className="font-headline text-2xl md:text-3xl font-bold tracking-wider text-white">
                               {sections.find(s => s.id === activeSection)?.title}
                            </h1>
                        </div>
                         <div className="grid w-full md:w-1/3 grid-cols-2 gap-2">
                            <RealTimeFeed />
                            <CommandersLog initialNotes={logNotes} onSave={handleSaveLog} />
                         </div>
                    </header>
                    
                    <div className="space-y-12">
                         <div className={activeSection === 'missions' ? 'block' : 'hidden'}>
                            <Section title="Manage Missions" description="Create, edit, and deploy new operations.">
                                <ManageMissions 
                                    missions={missions}
                                    missionTypes={missionTypes} 
                                    missionThemes={missionThemes}
                                    locations={locations.map(l => l.name)}
                                    requiredGearItems={requiredGearItems}
                                    onMissionAdd={handleAddMission}
                                    onMissionDelete={handleDeleteMission}
                                />
                            </Section>
                        </div>

                        <div className={activeSection === 'logs' ? 'block' : 'hidden'}>
                            <Section title="Player Logs" description="Review player activity and manage users.">
                                <PlayerLogs 
                                    players={players}
                                    onSuspendPlayer={handleSuspendPlayer}
                                />
                            </Section>
                        </div>

                        <div className={activeSection === 'promotions' ? 'block' : 'hidden'}>
                            <Section title="Rank Promotions" description="Approve promotions for eligible operators based on XP.">
                                 <RankPromotions 
                                    players={players} 
                                    onPromotePlayer={handlePromotePlayer}
                                />
                            </Section>
                        </div>

                        <div className={activeSection === 'config' ? 'block' : 'hidden'}>
                             <Section title="Configuration" description="Manage game parameters, locations, and gear.">
                                <div className="grid grid-cols-1 gap-8 tablet:grid-cols-2 desktop:grid-cols-2 tv:grid-cols-4">
                                    <ConfigCard className="lg:col-span-1">
                                        <ManageMissionTypes
                                            missionTypes={missionTypes}
                                            onAdd={handleAddMissionType}
                                            onDelete={handleDeleteMissionType}
                                        />
                                    </ConfigCard>
                                    <ConfigCard className="lg:col-span-1">
                                        <ManageMissionThemes
                                            missionThemes={missionThemes}
                                            onAdd={handleAddMissionTheme}
                                            onDelete={handleDeleteMissionTheme}
                                        />
                                    </ConfigCard>
                                    <ConfigCard className="lg:col-span-1">
                                        <ManageLocations 
                                            locations={locations}
                                            onAdd={handleAddLocation}
                                            onDelete={handleDeleteLocation}
                                        />
                                    </ConfigCard>
                                    <ConfigCard className="lg:col-span-1">
                                        <ManageRequiredGear
                                            gearItems={requiredGearItems}
                                            onAdd={handleAddRequiredGear}
                                            onDelete={handleDeleteRequiredGear}
                                        />
                                    </ConfigCard>
                                </div>
                            </Section>
                        </div>
                    </div>
                </main>
            </SidebarInset>
        </div>

        <MobileFooterNav 
            sections={sections}
            activeSection={activeSection}
            setActiveSection={setActiveSection}
            onLogout={() => router.push('/')}
        />
      </div>
    </SidebarProvider>
  );
}
