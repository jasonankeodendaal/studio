
"use client";

import * as React from "react";
import { useRouter } from 'next/navigation';
import { ManageMissions } from "@/components/admin/manage-missions";
import { RankPromotions } from "@/components/admin/rank-promotions";
import { ManageMissionTypes, MissionType, Theme } from "@/components/admin/manage-mission-types";
import { ManageMissionThemes } from "@/components/admin/manage-mission-themes";
import { ManageLocations } from "@/components/admin/manage-locations";
import { PlayerLogs } from "@/components/admin/player-logs";
import {
    addMission,
    deleteMission,
    promotePlayer,
    suspendPlayer,
    addLocation,
    deleteLocation,
    addMissionType,
    updateMissionType,
    deleteMissionType,
    addMissionTheme,
    updateMissionTheme,
    deleteMissionTheme,
    addRequiredGearItem,
    deleteRequiredGearItem,
    sendBroadcast,
    addPlayer,
    addInventoryItem,
    updateInventoryItem,
    deleteInventoryItem,
    getGeneratedAssets
} from "@/services/localDataService";
import { useToast } from "@/hooks/use-toast";
import { BroadcastForm } from "@/components/admin/broadcast-form";
import { ManageRequiredGear } from "@/components/admin/manage-required-gear";
import type { Mission, Player, RequiredGearItem, InventoryItem, Broadcast, GeneratedAsset } from "@/lib/types";
import { ClipboardList, BarChart, Users, Trophy, Settings, Sparkles, LogOut, Package, Euro, Trash2, MapPin, Shirt, Shield, Flag, Library, ImageIcon, Clapperboard, SlidersHorizontal } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import AnalyticsClientPage from './analytics/client-page';
import { MarketingImageGenerator } from "@/components/admin/marketing-image-generator";
import { MobileFooterNav } from "@/components/admin/mobile-footer-nav";
import { BriefingVideoGenerator } from "@/components/admin/briefing-video-generator";
import { InventoryPage } from "@/components/admin/inventory/inventory-page";
import { AssetLibrary } from "@/components/admin/asset-library";
import { RecycleBin } from "@/components/admin/recycle-bin";

export type LocationType = {
  id: string;
  name: string;
  address: string;
  mapUrl?: string;
  imageUrl?: string;
};

type AdminClientPageProps = {
    initialTab: string;
    missions: Mission[];
    players: Player[];
    missionTypes: MissionType[];
    missionThemes: Theme[];
    locations: LocationType[];
    requiredGearItems: RequiredGearItem[];
    inventory: InventoryItem[];
    broadcasts: Broadcast[];
    generatedAssets: GeneratedAsset[];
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

const navSections = [
    { id: 'missions', title: 'Missions', icon: ClipboardList },
    { id: 'inventory', title: 'Inventory', icon: Package },
    { id: 'finance', title: 'Finance', icon: Euro },
    { id: 'logs', title: 'Players', icon: Users },
    { id: 'promotions', title: 'Ranks', icon: Trophy },
    { id: 'config', title: 'Config', icon: Settings },
    { id: 'marketing', title: 'Marketing', icon: Sparkles },
    { id: 'settings', title: 'Settings', icon: SlidersHorizontal },
];


export default function AdminClientPage({ 
    initialTab,
    missions,
    players,
    missionTypes,
    missionThemes,
    locations,
    requiredGearItems,
    inventory,
    generatedAssets
}: AdminClientPageProps) {
  const router = useRouter();
  const { toast } = useToast();

  const handleTabChange = (value: string) => {
    router.push(`/admin?tab=${value}`);
  };
  
  const handleAddMission = async (newMission: Omit<Mission, 'id'>) => {
    try {
      await addMission(newMission);
      toast({ title: "Mission Created!", description: `Operation ${newMission.name} has been created.` });
      router.refresh();
    } catch (error) {
      toast({ variant: "destructive", title: "Operation Failed", description: `An error occurred while creating the mission.` });
    }
  };
  
  const handleDeleteMission = async (missionId: string) => {
    try {
      await deleteMission(missionId);
      toast({ title: "Mission Deleted", variant: "destructive" });
      router.refresh();
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to delete mission." });
    }
  };
  
  const handlePromotePlayer = async (playerId: string, newRank: string) => {
     try {
      await promotePlayer(playerId, newRank);
      const player = players.find(p => p.id === playerId);
      toast({ title: "Player Promoted!", description: `${player?.codename} promoted to ${newRank}.` });
      router.refresh();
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
      router.refresh();
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to suspend player." });
    }
  };

  const handleAddPlayer = async (newPlayer: Omit<Player, 'id'>) => {
    try {
        await addPlayer(newPlayer);
        toast({ title: "Player Created!", description: `${newPlayer.codename} has been added to the roster.` });
        router.refresh();
    } catch (error) {
        toast({ variant: "destructive", title: "Failed to create player." });
    }
  };

  const handleAddMissionType = async (newType: Omit<MissionType, 'id'>) => {
    try {
      await addMissionType(newType);
      toast({ title: "Mission Type Added" });
      router.refresh();
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to add Mission Type." });
    }
  };
  
  const handleDeleteMissionType = async (typeId: string, permanent: boolean = false) => {
     try {
      await deleteMissionType(typeId, permanent);
      toast({ title: `Mission Type ${permanent ? 'Permanently Deleted' : 'Moved to Recycle Bin'}`, variant: "destructive" });
      router.refresh();
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to delete Mission Type." });
    }
  };

  const handleRestoreMissionType = async (typeId: string) => {
    try {
      await updateMissionType(typeId, { isDeleted: false });
      toast({ title: "Mission Type Restored" });
      router.refresh();
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to restore Mission Type." });
    }
  };
  
  const handleAddMissionTheme = async (newTheme: Omit<Theme, 'id'>) => {
    try {
      await addMissionTheme(newTheme);
      toast({ title: "Mission Theme Added" });
      router.refresh();
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to add Mission Theme." });
    }
  };

  const handleDeleteMissionTheme = async (themeId: string, permanent: boolean = false) => {
    try {
      await deleteMissionTheme(themeId, permanent);
      toast({ title: `Mission Theme ${permanent ? 'Permanently Deleted' : 'Moved to Recycle Bin'}`, variant: "destructive" });
      router.refresh();
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to delete Mission Theme." });
    }
  };

    const handleRestoreMissionTheme = async (themeId: string) => {
    try {
      await updateMissionTheme(themeId, { isDeleted: false });
      toast({ title: "Mission Theme Restored" });
      router.refresh();
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to restore Mission Theme." });
    }
  };
  
  const handleAddLocation = async (newLocation: Omit<LocationType, 'id'>) => {
    try {
      await addLocation(newLocation);
      toast({ title: "Location Added" });
      router.refresh();
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to add location." });
    }
  };
  
  const handleDeleteLocation = async (locationId: string) => {
     try {
      await deleteLocation(locationId);
      toast({ title: "Location Deleted", variant: "destructive" });
      router.refresh();
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to delete location." });
    }
  };

  const handleAddRequiredGear = async (newItem: Omit<RequiredGearItem, 'id'>) => {
    try {
      await addRequiredGearItem(newItem);
      toast({ title: "Gear Item Added" });
      router.refresh();
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to add gear item." });
    }
  };

  const handleDeleteRequiredGear = async (itemId: string) => {
     try {
      await deleteRequiredGearItem(itemId);
      toast({ title: "Gear Item Deleted", variant: "destructive" });
      router.refresh();
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to delete gear item." });
    }
  };

  const handleSendBroadcast = async (message: string) => {
    try {
        await sendBroadcast(message);
        toast({ title: "Broadcast Sent!", description: "Your message has been sent to all players." });
        router.refresh();
    } catch (error) {
        toast({ variant: "destructive", title: "Failed to send broadcast." });
    }
  };
  
    const handleAddInventory = async (item: Omit<InventoryItem, 'id'>) => {
        try {
            await addInventoryItem(item);
            toast({ title: "Item Added", description: `${item.name} has been added to the inventory.` });
            router.refresh();
        } catch (error) {
            toast({ variant: "destructive", title: "Failed to add item." });
        }
    };
    
    const handleUpdateInventory = async (itemId: string, itemData: Partial<InventoryItem>) => {
        try {
            await updateInventoryItem(itemId, itemData);
            toast({ title: "Item Updated", description: `The item has been successfully updated.` });
            router.refresh();
        } catch (error) {
            toast({ variant: "destructive", title: "Failed to update item." });
        }
    };
    
    const handleDeleteInventory = async (itemId: string) => {
        try {
            await deleteInventoryItem(itemId);
            toast({ title: "Item Deleted", variant: "destructive" });
            router.refresh();
        } catch (error) {
            toast({ variant: "destructive", title: "Failed to delete item." });
        }
    };
    
    const activeMissionTypes = missionTypes.filter(mt => !mt.isDeleted);
    const deletedMissionTypes = missionTypes.filter(mt => mt.isDeleted);
    const activeMissionThemes = missionThemes.filter(mt => !mt.isDeleted);
    const deletedMissionThemes = missionThemes.filter(mt => mt.isDeleted);


  return (
      <div className="relative flex min-h-screen flex-col bg-background text-foreground">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat bg-fixed opacity-30"
          style={{ backgroundImage: "url('https://iili.io/FVlDXn9.png')" }}
          data-ai-hint="camo background"
        />
        <div className="absolute inset-0 bg-black/70" />

        <main className="relative p-4 md:p-8 space-y-8 mb-16 md:mb-0">
            <header className="flex items-center justify-between">
              <div>
                <h1 className="font-headline text-3xl font-bold tracking-wider text-white">
                    Admin Command
                </h1>
                <p className="text-muted-foreground">Welcome back, Commander.</p>
              </div>
              <div className="hidden md:flex items-center gap-4">
                 <div className="w-96">
                    <BroadcastForm onSend={handleSendBroadcast} />
                 </div>
                 <Button variant="outline" onClick={() => router.push('/')}>
                    <LogOut />
                    Logout
                 </Button>
              </div>
            </header>
            
            <Tabs defaultValue={initialTab} onValueChange={handleTabChange} className="w-full">
              <TabsList className="hidden md:grid w-full grid-cols-8">
                <TabsTrigger value="missions">Missions</TabsTrigger>
                <TabsTrigger value="inventory">Inventory</TabsTrigger>
                <TabsTrigger value="finance">Finance & Analytics</TabsTrigger>
                <TabsTrigger value="logs">Player Logs</TabsTrigger>
                <TabsTrigger value="promotions">Rank Promotions</TabsTrigger>
                <TabsTrigger value="config">Configuration</TabsTrigger>
                <TabsTrigger value="marketing">Marketing</TabsTrigger>
                <TabsTrigger value="settings">Settings</TabsTrigger>
              </TabsList>
              
              <TabsContent value="missions" className="mt-6">
                <Section title="Missions Overview" description="Create, edit, and deploy new operations.">
                    <ManageMissions 
                        missions={missions}
                        missionTypes={activeMissionTypes} 
                        missionThemes={activeMissionThemes}
                        locations={locations}
                        requiredGearItems={requiredGearItems}
                        inventory={inventory}
                        onMissionAdd={handleAddMission}
                        onMissionDelete={handleDeleteMission}
                    />
                </Section>
              </TabsContent>

              <TabsContent value="inventory" className="mt-6">
                <Section title="Inventory Management" description="Track, manage, and assign all organizational assets.">
                    <InventoryPage
                        inventoryItems={inventory}
                        onAddItem={handleAddInventory}
                        onUpdateItem={handleUpdateInventory}
                        onDeleteItem={handleDeleteInventory}
                    />
                </Section>
              </TabsContent>

              <TabsContent value="finance" className="mt-6">
                  <AnalyticsClientPage missions={missions} players={players} />
              </TabsContent>
              
              <TabsContent value="logs" className="mt-6">
                 <Section title="Player Logs" description="Review player activity and manage users.">
                    <PlayerLogs 
                        players={players}
                        onSuspendPlayer={handleSuspendPlayer}
                        onAddPlayer={handleAddPlayer}
                        onPromotePlayer={handlePromotePlayer}
                    />
                </Section>
              </TabsContent>

              <TabsContent value="promotions" className="mt-6">
                <Section title="Rank Promotions" description="This is the complete list of all available ranks and the XP required to achieve them. Promotions are awarded automatically as players earn XP.">
                     <RankPromotions />
                </Section>
              </TabsContent>

              <TabsContent value="config" className="mt-6">
                 <Section title="Configuration" description="Manage game parameters, locations, and gear.">
                    <Tabs defaultValue="types" className="w-full">
                        <TabsList className="grid w-full grid-cols-4">
                            <TabsTrigger value="types">
                                <Flag className="h-4 w-4 md:mr-2" />
                                <span className="hidden md:inline">Mission Types</span>
                            </TabsTrigger>
                            <TabsTrigger value="themes">
                                <Shield className="h-4 w-4 md:mr-2" />
                                <span className="hidden md:inline">Mission Themes</span>
                            </TabsTrigger>
                            <TabsTrigger value="locations">
                                <MapPin className="h-4 w-4 md:mr-2" />
                                <span className="hidden md:inline">Locations</span>
                            </TabsTrigger>
                            <TabsTrigger value="gear">
                                <Shirt className="h-4 w-4 md:mr-2" />
                                <span className="hidden md:inline">Required Gear</span>
                            </TabsTrigger>
                        </TabsList>
                        <TabsContent value="types" className="mt-4">
                            <ManageMissionTypes
                                missionTypes={activeMissionTypes}
                                onAdd={handleAddMissionType}
                                onDelete={handleDeleteMissionType}
                            />
                        </TabsContent>
                         <TabsContent value="themes" className="mt-4">
                             <ManageMissionThemes
                                missionThemes={activeMissionThemes}
                                onAdd={handleAddMissionTheme}
                                onDelete={handleDeleteMissionTheme}
                            />
                        </TabsContent>
                         <TabsContent value="locations" className="mt-4">
                              <ManageLocations 
                                locations={locations}
                                onAdd={handleAddLocation}
                                onDelete={handleDeleteLocation}
                            />
                        </TabsContent>
                         <TabsContent value="gear" className="mt-4">
                            <ManageRequiredGear
                                gearItems={requiredGearItems}
                                onAdd={handleAddRequiredGear}
                                onDelete={handleDeleteRequiredGear}
                            />
                        </TabsContent>
                    </Tabs>
                    <div className="mt-8">
                        <RecycleBin 
                            deletedMissionTypes={deletedMissionTypes}
                            deletedMissionThemes={deletedMissionThemes}
                            onRestoreType={handleRestoreMissionType}
                            onDeleteType={handleDeleteMissionType}
                            onRestoreTheme={handleRestoreMissionTheme}
                            onDeleteTheme={handleDeleteMissionTheme}
                        />
                    </div>
                </Section>
              </TabsContent>

               <TabsContent value="marketing" className="mt-6">
                 <Section title="AI Marketing Toolkit" description="Generate promotional assets for missions, social media, and more.">
                    <Tabs defaultValue="image" className="w-full">
                      <TabsList className="grid w-full grid-cols-3">
                         <TabsTrigger value="image">
                            <ImageIcon className="h-4 w-4 md:mr-2" />
                            <span className="hidden md:inline">Image Studio</span>
                          </TabsTrigger>
                          <TabsTrigger value="video">
                            <Clapperboard className="h-4 w-4 md:mr-2" />
                            <span className="hidden md:inline">Briefing Video Generator</span>
                          </TabsTrigger>
                          <TabsTrigger value="library">
                            <Library className="h-4 w-4 md:mr-2" />
                            <span className="hidden md:inline">Asset Library</span>
                          </TabsTrigger>
                      </TabsList>
                      <TabsContent value="image" className="mt-4">
                        <MarketingImageGenerator 
                            onAssetGenerated={router.refresh}
                            missions={missions}
                        />
                      </TabsContent>
                      <TabsContent value="video" className="mt-4">
                        <BriefingVideoGenerator missionTypes={activeMissionTypes} onAssetGenerated={router.refresh} />
                      </TabsContent>
                      <TabsContent value="library" className="mt-4">
                        <AssetLibrary assets={generatedAssets} />
                      </TabsContent>
                    </Tabs>
                 </Section>
              </TabsContent>

              <TabsContent value="settings" className="mt-6">
                <Section title="Application Settings" description="Configure global application settings.">
                    <Card className="bg-black/50 backdrop-blur-sm border-white/20">
                        <CardHeader>
                            <CardTitle>Coming Soon</CardTitle>
                            <CardDescription>This section is under construction.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <p>Global settings for the Tactical Ops Center will be managed here in a future update.</p>
                        </CardContent>
                    </Card>
                </Section>
              </TabsContent>
            </Tabs>
        </main>
         <MobileFooterNav 
            sections={navSections}
            activeSection={initialTab}
            setActiveSection={handleTabChange}
            onLogout={() => router.push('/')}
        />
      </div>
  );
}
