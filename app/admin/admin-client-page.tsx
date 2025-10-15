
"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from 'next/navigation';
import useSWR from 'swr';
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
    updatePlayer,
    addInventoryItem,
    updateInventoryItem,
    deleteInventoryItem,
    getGeneratedAssets,
    updateSettings as updateSettingsService,
    addRank as addRankService,
    updateRank as updateRankService,
    addSupplier,
    updateSupplier,
    deleteSupplier,
    addSponsor,
    deleteSponsor,
    addVoucher,
    deleteVoucher,
    updateMissionStatus,
    getVouchers,
    getPlayers,
    getAllMissions,
    getInventory,
} from "@/services/localDataService";
import { fileToDataUri } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { BroadcastForm } from "@/components/admin/broadcast-form";
import { ManageRequiredGear } from "@/components/admin/manage-required-gear";
import type { Mission, Player, RequiredGearItem, InventoryItem, Broadcast, GeneratedAsset, Rank, Supplier, Sponsor, Voucher } from "@/lib/types";
import { ClipboardList, Users, Trophy, Settings, Sparkles, LogOut, Package, Trash2, MapPin, Shirt, Shield, Flag, Library, ImageIcon, Clapperboard, SlidersHorizontal, Building, Save, Rss, Banknote, HelpCircle, Info, Handshake, Plus, X, FileText, Gavel, Ticket, Gift, Share2, UserCog, Eye, CreditCard, Loader2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MarketingImageGenerator } from "@/components/admin/marketing-image-generator";
import { MobileFooterNav } from "@/components/admin/mobile-footer-nav";
import { BriefingVideoGenerator } from "@/components/admin/briefing-video-generator";
import { InventoryPage } from "@/components/admin/inventory/inventory-page";
import { AssetLibrary } from "@/components/admin/asset-library";
import { RecycleBin } from "@/components/admin/recycle-bin";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RankIcon } from "@/components/rank-icon";
import { Textarea } from "@/components/ui/textarea";
import { ManageSuppliers } from "@/components/admin/manage-suppliers";
import { PlayerLeaderboard } from "@/components/admin/analytics/player-leaderboard";
import { FinancialAnalytics } from "@/components/admin/analytics/financial-analytics";
import { ManageSponsors } from "@/components/admin/manage-sponsors";
import { InvoiceGenerator } from "@/components/admin/invoice-generator";
import { ManageVouchers } from "@/components/admin/manage-vouchers";
import { Switch } from "@/components/ui/switch";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { MissionLibrary } from "@/components/admin/mission-library";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import Link from "next/link";

const RandIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <text
      x="50%"
      y="50%"
      dominantBaseline="middle"
      textAnchor="middle"
      fontSize="18"
      fontWeight="bold"
      fill="currentColor"
    >
      R
    </text>
  </svg>
);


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
    settings: { [key:string]: any };
    ranks: Rank[];
    suppliers: Supplier[];
    sponsors: Sponsor[];
    vouchers: Voucher[];
};

const SettingsSection = ({ title, description, children, icon: Icon }: { title: string, description: string, children: React.ReactNode, icon?: React.ElementType }) => (
    <Card className="bg-card/80 backdrop-blur-sm">
        <CardHeader>
            <CardTitle className="font-headline text-destructive flex items-center gap-2">
               {Icon && <Icon />} {title}
            </CardTitle>
            <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
            {children}
        </CardContent>
    </Card>
);



const navSections = [
    { id: 'missions', title: 'Missions', icon: ClipboardList },
    { id: 'inventory', title: 'Inventory', icon: Package },
    { id: 'finance', title: 'Finance', icon: RandIcon },
    { id: 'players', title: 'Players', icon: Users },
    { id: 'ranks', title: 'Ranks', icon: Trophy },
    { id: 'config', title: 'Config', icon: Settings },
    { id: 'library', title: 'Library', icon: Library },
    { id: 'marketing', title: 'Marketing', icon: Sparkles },
    { id: 'settings', title: 'Settings', icon: SlidersHorizontal },
];


export default function AdminClientPage({ 
    initialTab,
    missions: initialMissions,
    players: initialPlayers,
    missionTypes: initialMissionTypes,
    missionThemes: initialMissionThemes,
    locations: initialLocations,
    requiredGearItems: initialRequiredGearItems,
    inventory: initialInventory,
    broadcasts: initialBroadcasts,
    generatedAssets: initialGeneratedAssets,
    settings: initialSettings,
    ranks: initialRanks,
    suppliers: initialSuppliers,
    sponsors: initialSponsors,
    vouchers: initialVouchers,
}: AdminClientPageProps) {
  const router = useRouter();
  const { toast } = useToast();

  const { data: players, error: playersError, mutate: mutatePlayers } = useSWR('players', getPlayers, {
    fallbackData: initialPlayers,
    refreshInterval: 5000,
  });
  
  const { data: missions, mutate: mutateMissions } = useSWR('missions', getAllMissions, {
    fallbackData: initialMissions,
    refreshInterval: 5000,
  });

  const { data: inventory, mutate: mutateInventory } = useSWR('inventory', getInventory, {
    fallbackData: initialInventory,
    refreshInterval: 5000,
  });

  const [missionTypes, setMissionTypes] = React.useState(initialMissionTypes);
  const [missionThemes, setMissionThemes] = React.useState(initialMissionThemes);
  const [locations, setLocations] = React.useState(initialLocations);
  const [requiredGearItems, setRequiredGearItems] = React.useState(initialRequiredGearItems);
  const [broadcasts, setBroadcasts] = React.useState(initialBroadcasts);
  const [generatedAssets, setGeneratedAssets] = React.useState(initialGeneratedAssets);
  const [settings, setSettings] = React.useState(initialSettings);
  const [ranks, setRanks] = React.useState(initialRanks);
  const [suppliers, setSuppliers] = React.useState(initialSuppliers);
  const [sponsors, setSponsors] = React.useState(initialSponsors);
  const [vouchers, setVouchers] = React.useState(initialVouchers);

  const [isSaving, setIsSaving] = React.useState(false);
  const [perkInputs, setPerkInputs] = React.useState<Record<string, string>>({});
  const [isInvoiceGeneratorOpen, setIsInvoiceGeneratorOpen] = React.useState(false);
  const [isAddRankDialogOpen, setIsAddRankDialogOpen] = React.useState(false);
  const [newRankData, setNewRankData] = React.useState({ name: '', xp: 0, imageFile: null as File | null });
  const [isSuperAdmin, setIsSuperAdmin] = React.useState(false);

  React.useEffect(() => {
    const superAdminLoggedIn = sessionStorage.getItem('isSuperAdmin') === 'true';
    setIsSuperAdmin(superAdminLoggedIn);
  }, []);

  const handleSettingsChange = (key: string, value: any, nestedKey?: string, subNestedKey?: string, thirdNestedKey?: string) => {
    setSettings(prev => {
        const newSettings = JSON.parse(JSON.stringify(prev)); // Deep copy to prevent mutation issues

        if (nestedKey && subNestedKey && thirdNestedKey) {
            if (!newSettings[nestedKey]) newSettings[nestedKey] = {};
            if (!newSettings[nestedKey][subNestedKey]) newSettings[nestedKey][subNestedKey] = {};
            if (!newSettings[nestedKey][subNestedKey][thirdNestedKey]) newSettings[nestedKey][subNestedKey][thirdNestedKey] = {};
            newSettings[nestedKey][subNestedKey][thirdNestedKey][key] = value;
        } else if (nestedKey && subNestedKey) {
            if (!newSettings[nestedKey]) newSettings[nestedKey] = {};
            if (!newSettings[nestedKey][subNestedKey]) newSettings[nestedKey][subNestedKey] = {};
            newSettings[nestedKey][subNestedKey][key] = value;
        } else if (nestedKey) {
            if (!newSettings[nestedKey]) newSettings[nestedKey] = {};
            newSettings[nestedKey][key] = value;
        } else {
            newSettings[key] = value;
        }
        
        return newSettings;
    });
  };

  const handleRankChange = (rankId: string, field: 'name' | 'xp' | 'imageUrl', value: string | number | null) => {
    setRanks(prev => prev.map(r => r.id === rankId ? { ...r, [field]: value } : r));
  };

    const handleRankImageUpload = async (rankId: string, file: File) => {
        setIsSaving(true);
        toast({ title: `Uploading image for rank...` });
        try {
            const imageUrl = await fileToDataUri(file);
            handleRankChange(rankId, 'imageUrl', imageUrl);
            toast({ title: "Image uploaded!", description: "Save changes to apply." });
        } catch (error) {
            toast({ variant: "destructive", title: "Upload Failed" });
        } finally {
            setIsSaving(false);
        }
    };

    const handleAddPerk = (rankId: string) => {
        const perkText = perkInputs[rankId]?.trim();
        if (perkText) {
            setRanks(prevRanks => prevRanks.map(rank => {
                if (rank.id === rankId) {
                    const newPerks = [...(rank.perks || []), perkText];
                    return { ...rank, perks: newPerks };
                }
                return rank;
            }));
            setPerkInputs(prev => ({ ...prev, [rankId]: '' }));
        }
    };

    const handleRemovePerk = (rankId: string, perkIndex: number) => {
        setRanks(prevRanks => prevRanks.map(rank => {
            if (rank.id === rankId) {
                const newPerks = (rank.perks || []).filter((_, index) => index !== perkIndex);
                return { ...rank, perks: newPerks };
            }
            return rank;
        }));
    };
  
    const handleAddRank = async () => {
        if (!newRankData.name || newRankData.xp <= 0) {
            toast({ variant: "destructive", title: "Invalid Data", description: "Please provide a valid name and XP value." });
            return;
        }
        setIsSaving(true);
        try {
            let imageUrl: string | undefined = undefined;
            if (newRankData.imageFile) {
                imageUrl = await fileToDataUri(newRankData.imageFile);
            }

            const newRank: Omit<Rank, 'id'> = {
                name: newRankData.name,
                xp: newRankData.xp,
                imageUrl: imageUrl,
                perks: [],
            };

            const newRankId = await addRankService(newRank);
            setRanks(prev => [...prev, { ...newRank, id: newRankId }].sort((a,b) => a.xp - b.xp));
            toast({ title: "Rank Added", description: `${newRank.name} has been added to the rank system.` });
            setIsAddRankDialogOpen(false);
            setNewRankData({ name: '', xp: 0, imageFile: null });
        } catch (error) {
            toast({ variant: "destructive", title: "Error Adding Rank" });
        } finally {
            setIsSaving(false);
        }
    };


  const handleLogoUpload = async (file: File) => {
    setIsSaving(true);
    toast({ title: "Uploading Logo..." });
    try {
        const imageUrl = await fileToDataUri(file);
        handleSettingsChange('logoUrl', imageUrl);
        toast({ title: "Logo Uploaded!", description: "Save changes to apply." });
    } catch (error) {
        toast({ variant: "destructive", title: "Upload Failed", description: "Could not upload your logo." });
    } finally {
        setIsSaving(false);
    }
  }

  const handleSetAdmin = async (playerId: string) => {
    try {
      await updatePlayer(playerId, { role: 'admin' });
      mutatePlayers();
      toast({ title: "Admin Added", description: "Player has been promoted to admin." });
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to promote to admin." });
    }
  };
  
  const handleRemoveAdmin = async (playerId: string) => {
    try {
      await updatePlayer(playerId, { role: 'player' });
      mutatePlayers();
      toast({ title: "Admin Removed", variant: 'destructive' });
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to remove admin." });
    }
  };


  const handleSaveChanges = async () => {
    setIsSaving(true);
    try {
        await updateSettingsService(settings);
        
        for (const rank of ranks) {
            await updateRankService(rank.id!, { name: rank.name, xp: rank.xp, perks: rank.perks, imageUrl: rank.imageUrl });
        }

        toast({ title: "Settings Saved", description: "Your changes have been successfully saved." });
    } catch (error) {
        console.error("Failed to save settings:", error);
        toast({ variant: "destructive", title: "Error", description: "Failed to save settings." });
    } finally {
        setIsSaving(false);
    }
  };


  const handleTabChange = (value: string) => {
    router.push(`/admin?tab=${value}`);
  };
  
  const handleAddMission = async (newMissionData: Omit<Mission, 'id'>) => {
    try {
      await addMission(newMissionData);
      mutateMissions();
      toast({ title: "Mission Created!", description: `Operation ${newMissionData.name} has been created.` });
    } catch (error) {
      toast({ variant: "destructive", title: "Operation Failed", description: `An error occurred while creating the mission.` });
    }
  };
  
  const handleDeleteMission = async (missionId: string, permanent: boolean = false) => {
    try {
      await deleteMission(missionId, permanent);
      mutateMissions();
      toast({ title: `Mission ${permanent ? 'Permanently Deleted' : 'Moved to Recycle Bin'}`, variant: "destructive" });
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to delete mission." });
    }
  };
  
  const handleRestoreMission = async (missionId: string) => {
    try {
        await updateMissionStatus(missionId, 'Upcoming');
        mutateMissions();
        toast({ title: "Mission Restored" });
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to restore mission." });
    }
  };
  
  const handlePromotePlayer = async (playerId: string, newRank: string) => {
     try {
      await promotePlayer(playerId, newRank);
      mutatePlayers();
      const player = players?.find(p => p.id === playerId);
      toast({ title: "Player Promoted!", description: `${player?.codename} promoted to ${newRank}.` });
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to promote player." });
    }
  };
  
  const handleSuspendPlayer = async (playerId: string) => {
    try {
      await suspendPlayer(playerId);
      const player = players?.find(p => p.id === playerId);
      const newStatus = player?.status === 'active' ? 'suspended' : 'active';
      mutatePlayers();
      toast({ title: `Player ${newStatus === 'active' ? 'Reactivated' : 'Suspended'}`, description: `${player?.codename} is now ${newStatus}.`, variant: newStatus === 'active' ? 'default' : 'destructive'});
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to suspend player." });
    }
  };

  const handleAddPlayer = async (newPlayerData: Omit<Player, 'id'>): Promise<{ newPlayer: Player; welcomeVoucher: Voucher | null; } | undefined> => {
    try {
        const result = await addPlayer(newPlayerData);
        mutatePlayers();
        toast({ title: "Player Created!", description: `${result.newPlayer.codename} has been added to the roster.` });
        return result;
    } catch (error: any) {
        toast({ variant: "destructive", title: "Failed to create player.", description: error.message });
        return undefined;
    }
  };

  const handleAddMissionType = async (newTypeData: Omit<MissionType, 'id'>) => {
    try {
      const newTypeId = await addMissionType(newTypeData);
      const newType = { ...newTypeData, id: newTypeId };
      setMissionTypes(prev => [newType, ...prev]);
      toast({ title: "Mission Type Added" });
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to add Mission Type." });
    }
  };
  
  const handleDeleteMissionType = async (typeId: string, permanent: boolean = false) => {
     try {
      await deleteMissionType(typeId, permanent);
      if (permanent) {
        setMissionTypes(prev => prev.filter(mt => mt.id !== typeId || mt.isDeleted));
      } else {
        setMissionTypes(prev => prev.map(mt => mt.id === typeId ? { ...mt, isDeleted: true } : mt));
      }
      toast({ title: `Mission Type ${permanent ? 'Permanently Deleted' : 'Moved to Recycle Bin'}`, variant: "destructive" });
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to delete Mission Type." });
    }
  };

  const handleRestoreMissionType = async (typeId: string) => {
    try {
      await updateMissionType(typeId, { isDeleted: false });
      setMissionTypes(prev => prev.map(mt => mt.id === typeId ? { ...mt, isDeleted: false } : mt));
      toast({ title: "Mission Type Restored" });
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to restore Mission Type." });
    }
  };
  
  const handleAddMissionTheme = async (newThemeData: Omit<Theme, 'id'>) => {
    try {
      const newThemeId = await addMissionTheme(newThemeData);
      const newTheme = { ...newThemeData, id: newThemeId };
      setMissionThemes(prev => [newTheme, ...prev]);
      toast({ title: "Mission Theme Added" });
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to add Mission Theme." });
    }
  };

  const handleDeleteMissionTheme = async (themeId: string, permanent: boolean = false) => {
    try {
      await deleteMissionTheme(themeId, permanent);
      if (permanent) {
        setMissionThemes(prev => prev.filter(mt => mt.id !== themeId || mt.isDeleted));
      } else {
        setMissionThemes(prev => prev.map(mt => mt.id === themeId ? { ...mt, isDeleted: true } : mt));
      }
      toast({ title: `Mission Theme ${permanent ? 'Permanently Deleted' : 'Moved to Recycle Bin'}`, variant: "destructive" });
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to delete Mission Theme." });
    }
  };

    const handleRestoreMissionTheme = async (themeId: string) => {
    try {
      await updateMissionTheme(themeId, { isDeleted: false });
      setMissionThemes(prev => prev.map(mt => mt.id === themeId ? { ...mt, isDeleted: false } : mt));
      toast({ title: "Mission Theme Restored" });
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to restore Mission Theme." });
    }
  };
  
  const handleAddLocation = async (newLocationData: Omit<LocationType, 'id'>) => {
    try {
      const newLocationId = await addLocation(newLocationData);
      const newLocation = { ...newLocationData, id: newLocationId };
      setLocations(prev => [newLocation, ...prev]);
      toast({ title: "Location Added" });
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to add location." });
    }
  };
  
  const handleDeleteLocation = async (locationId: string) => {
     try {
      await deleteLocation(locationId);
      setLocations(prev => prev.filter(l => l.id !== locationId));
      toast({ title: "Location Deleted", variant: "destructive" });
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to delete location." });
    }
  };

  const handleAddRequiredGear = async (newItemData: Omit<RequiredGearItem, 'id'>) => {
    try {
      const newItemId = await addRequiredGearItem(newItemData);
      const newItem = { ...newItemData, id: newItemId };
      setRequiredGearItems(prev => [newItem, ...prev]);
      toast({ title: "Gear Item Added" });
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to add gear item." });
    }
  };

  const handleDeleteRequiredGear = async (itemId: string) => {
     try {
      await deleteRequiredGearItem(itemId);
      setRequiredGearItems(prev => prev.filter(i => i.id !== itemId));
      toast({ title: "Gear Item Deleted", variant: "destructive" });
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to delete gear item." });
    }
  };

  const handleSendBroadcast = async (message: string) => {
    try {
        const newBroadcastId = await sendBroadcast(message);
        const newBroadcast: Broadcast = { id: newBroadcastId, message, timestamp: new Date().toISOString() };
        setBroadcasts(prev => [newBroadcast, ...prev]);
        toast({ title: "Broadcast Sent!", description: "Your message has been sent to all players." });
    } catch (error) {
        toast({ variant: "destructive", title: "Failed to send broadcast." });
    }
  };
  
    const handleAddInventory = async (itemData: Omit<InventoryItem, 'id'>) => {
        try {
            await addInventoryItem(itemData);
            mutateInventory();
            toast({ title: "Item Added", description: `${itemData.name} has been added to the inventory.` });
        } catch (error) {
            toast({ variant: "destructive", title: "Failed to add item." });
        }
    };
    
    const handleUpdateInventory = async (itemId: string, itemData: Partial<InventoryItem>) => {
        try {
            await updateInventoryItem(itemId, itemData);
            mutateInventory();
            toast({ title: "Item Updated", description: `The item has been successfully updated.` });
        } catch (error) {
            toast({ variant: "destructive", title: "Failed to update item." });
        }
    };
    
    const handleDeleteInventory = async (itemId: string) => {
        try {
            await deleteInventoryItem(itemId);
            mutateInventory();
            toast({ title: "Item Deleted", variant: "destructive" });
        } catch (error) {
            toast({ variant: "destructive", title: "Failed to delete item." });
        }
    };
    
    const handleAddSupplier = async (supplierData: Omit<Supplier, 'id'>) => {
        const newId = await addSupplier(supplierData);
        setSuppliers(prev => [{...supplierData, id: newId}, ...prev]);
        toast({ title: "Supplier Added" });
    };

    const handleUpdateSupplier = async (id: string, supplierData: Partial<Omit<Supplier, 'id'>>) => {
        await updateSupplier(id, supplierData);
        setSuppliers(prev => prev.map(s => s.id === id ? {...s, ...supplierData} : s));
        toast({ title: "Supplier Updated" });
    };

    const handleDeleteSupplier = async (id: string) => {
        await deleteSupplier(id);
        setSuppliers(prev => prev.filter(s => s.id !== id));
        toast({ title: "Supplier Deleted", variant: "destructive" });
    };

    const handleAddSponsor = async (sponsorData: Omit<Sponsor, 'id'>) => {
        const newId = await addSponsor(sponsorData);
        setSponsors(prev => [{...sponsorData, id: newId}, ...prev]);
        toast({ title: "Sponsor Added" });
    };

    const handleDeleteSponsor = async (id: string) => {
        await deleteSponsor(id);
        setSponsors(prev => prev.filter(s => s.id !== id));
        toast({ title: "Sponsor Removed", variant: "destructive" });
    };
    
    const handleAddVoucher = async (voucherData: Omit<Voucher, 'id' | 'createdAt' | 'isUsed'>, quantity: number = 1) => {
        try {
            await addVoucher(voucherData, quantity);
            const updatedVouchers = await getVouchers();
            setVouchers(updatedVouchers);
            toast({title: `Voucher${quantity > 1 ? 's' : ''} Created`, description: `Successfully created ${quantity} voucher(s).`})
        } catch (error: any) {
            toast({variant: "destructive", title: "Failed to create voucher.", description: error.message})
        }
    };
    
    const handleDeleteVoucher = async (id: string) => {
        await deleteVoucher(id);
        setVouchers(prev => prev.filter(v => v.id !== id));
        toast({title: "Voucher Deleted", variant: "destructive"})
    };

    const refreshGeneratedAssets = async () => {
        const assets = await getGeneratedAssets();
        setGeneratedAssets(assets);
    };

    if (!missions || !players || !inventory) {
      return <div className="flex items-center justify-center min-h-screen"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    const activeMissions = missions.filter(m => !m.isDeleted);
    const deletedMissions = missions.filter(m => m.isDeleted);
    const activeMissionTypes = missionTypes.filter(mt => !mt.isDeleted);
    const deletedMissionTypes = missionTypes.filter(m => m.isDeleted);
    const activeMissionThemes = missionThemes.filter(mt => !mt.isDeleted);
    const deletedMissionThemes = missionThemes.filter(mt => mt.isDeleted);
    
    const safeDashboardVisibility = settings.dashboardVisibility || {
        admin: { analytics: {} },
        player: {},
    };
    const adminPlayers = players?.filter(p => p.role === 'admin') || [];
    const regularPlayers = players?.filter(p => p.role !== 'admin') || [];

  return (
      <>
        <div className="relative flex min-h-screen flex-col bg-black" id="admin">
          <main className="relative z-10 p-4 space-y-8" id="main-content">
              <header className="flex items-center justify-between">
                <div>
                  <Button variant="outline" size="sm" onClick={() => router.push('/')} className="mb-2">
                      <LogOut />
                      <span className="inline ml-2">Logout</span>
                  </Button>
                  <div className="flex items-center gap-4">
                    <div className="bg-white rounded-full p-2 shadow-md">
                      <Image src="https://iili.io/FXMqacX.png" alt="Bosjol Logo" width={80} height={80} />
                    </div>
                    <h1 className="font-headline text-3xl font-bold tracking-wider text-white">
                        Admin Command
                    </h1>
                  </div>
                  <p className="text-muted-foreground mt-1">Welcome back, Commander.</p>
                </div>
                <div className="w-96">
                   <BroadcastForm onSend={handleSendBroadcast} />
                </div>
              </header>
              
              <Tabs defaultValue={initialTab} onValueChange={handleTabChange} className="w-full">
                <TabsList className="grid w-full grid-cols-9">
                  {navSections.map(section => {
                    const isVisible = safeDashboardVisibility.admin?.[section.id as keyof typeof safeDashboardVisibility.admin];
                    if (!isVisible) return null;
                    return (
                        <TooltipProvider key={section.id}>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <TabsTrigger value={section.id} className="text-xs">
                                        <section.icon className="h-5 w-5" />
                                    </TabsTrigger>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p>{section.title}</p>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                    )
                  })}
                </TabsList>
                
                {safeDashboardVisibility.admin?.missions && <TabsContent value="missions" className="mt-6">
                  <ManageMissions 
                      missions={activeMissions}
                      missionTypes={activeMissionTypes} 
                      missionThemes={activeMissionThemes}
                      locations={locations}
                      requiredGearItems={requiredGearItems}
                      inventory={inventory}
                      onMissionAdd={handleAddMission}
                      onMissionDelete={handleDeleteMission}
                  />
                </TabsContent>}

                {safeDashboardVisibility.admin?.inventory && <TabsContent value="inventory" className="mt-6">
                  <InventoryPage
                      inventoryItems={inventory}
                      suppliers={suppliers}
                      onAddItem={handleAddInventory}
                      onUpdateItem={handleUpdateInventory}
                      onDeleteItem={handleDeleteInventory}
                  />
                </TabsContent>}

                {safeDashboardVisibility.admin?.finance && <TabsContent value="finance" className="mt-6">
                   <Card className="bg-card/50 backdrop-blur-sm border-primary/20 mb-6">
                      <CardHeader>
                          <CardTitle className="font-headline text-destructive">Payment Gateway</CardTitle>
                          <CardDescription>Configure your Yoco payment keys to enable online payments.</CardDescription>
                      </CardHeader>
                      <CardContent>
                          <Button asChild>
                              <Link href="/admin/yoco">
                                  <CreditCard className="mr-2"/>
                                  Setup Yoco Payments
                              </Link>
                          </Button>
                      </CardContent>
                  </Card>
                   {safeDashboardVisibility.admin?.analytics?.financial && <FinancialAnalytics missions={missions} players={players || []} />}
                </TabsContent>}
                
                {safeDashboardVisibility.admin?.players && <TabsContent value="players" className="mt-6">
                  {playersError ? <div className="text-destructive">Failed to load player data.</div> :
                   !players ? <Loader2 className="animate-spin" /> : 
                   <PlayerLogs 
                      players={players}
                      onSuspendPlayer={handleSuspendPlayer}
                      onAddPlayer={handleAddPlayer}
                      onPromotePlayer={handlePromotePlayer}
                  />}
                </TabsContent>}

                {safeDashboardVisibility.admin?.ranks && <TabsContent value="ranks" className="mt-6">
                  <div className="grid grid-cols-5 gap-8">
                      <div className="col-span-3">
                          <RankPromotions />
                      </div>
                      <div className="col-span-2">
                          {safeDashboardVisibility.admin?.analytics?.playerLeaderboard && <PlayerLeaderboard players={players || []} missions={missions} />}
                      </div>
                  </div>
                </TabsContent>}

                {safeDashboardVisibility.admin?.config && <TabsContent value="config" className="mt-6">
                  <div className="space-y-6">
                      <header>
                          <h2 className="font-headline text-3xl font-bold tracking-wider text-white">Configuration</h2>
                          <p className="text-muted-foreground">Manage game parameters, locations, and gear.</p>
                      </header>
                      <Tabs defaultValue="types" className="w-full">
                          <TabsList className="grid w-full grid-cols-6">
                              <TabsTrigger value="types">
                                  <Flag className="h-4 w-4 mr-2" />
                                  <span>Types</span>
                              </TabsTrigger>
                              <TabsTrigger value="themes">
                                  <Shield className="h-4 w-4 mr-2" />
                                  <span>Themes</span>
                              </TabsTrigger>
                              <TabsTrigger value="locations">
                                  <MapPin className="h-4 w-4 mr-2" />
                                  <span>Locations</span>
                              </TabsTrigger>
                              <TabsTrigger value="gear">
                                  <Shirt className="h-4 w-4 mr-2" />
                                  <span>Gear</span>
                              </TabsTrigger>
                              <TabsTrigger value="suppliers">
                                  <Building className="h-4 w-4 mr-2" />
                                  <span>Suppliers</span>
                              </TabsTrigger>
                              <TabsTrigger value="vouchers">
                                  <Ticket className="h-4 w-4 mr-2" />
                                  <span>Vouchers</span>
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
                          <TabsContent value="suppliers" className="mt-4">
                              <ManageSuppliers
                                  suppliers={suppliers}
                                  onAdd={handleAddSupplier}
                                  onUpdate={handleUpdateSupplier}
                                  onDelete={handleDeleteSupplier}
                              />
                          </TabsContent>
                           <TabsContent value="vouchers" className="mt-4">
                              <ManageVouchers
                                  vouchers={vouchers}
                                  players={players || []}
                                  onAdd={handleAddVoucher}
                                  onDelete={handleDeleteVoucher}
                              />
                          </TabsContent>
                      </Tabs>
                      <div className="mt-8">
                          <RecycleBin 
                              deletedMissions={deletedMissions}
                              deletedMissionTypes={deletedMissionTypes}
                              deletedMissionThemes={deletedMissionThemes}
                              onRestoreMission={handleRestoreMission}
                              onDeleteMission={handleDeleteMission}
                              onRestoreType={handleRestoreMissionType}
                              onDeleteType={handleDeleteMissionType}
                              onRestoreTheme={handleRestoreMissionTheme}
                              onDeleteTheme={handleDeleteMissionTheme}
                          />
                      </div>
                   </div>
                </TabsContent>}

                {safeDashboardVisibility.admin?.library && <TabsContent value="library" className="mt-6">
                    <MissionLibrary missions={activeMissions} />
                </TabsContent>}
                 
                 {safeDashboardVisibility.admin?.marketing && <TabsContent value="marketing" className="mt-6">
                  <div className="space-y-6">
                      <header>
                          <h2 className="font-headline text-3xl font-bold tracking-wider text-white">AI Marketing Toolkit</h2>
                          <p className="text-muted-foreground">Generate promotional assets for missions, social media, and more.</p>
                      </header>
                      <Tabs defaultValue="image" className="w-full">
                        <TabsList className="grid w-full grid-cols-3">
                          <TabsTrigger value="image">
                              <ImageIcon className="h-4 w-4 mr-2" />
                              <span>Image Studio</span>
                            </TabsTrigger>
                            <TabsTrigger value="video">
                              <Clapperboard className="h-4 w-4 mr-2" />
                              <span>Briefing Video</span>
                            </TabsTrigger>
                            <TabsTrigger value="library">
                              <Library className="h-4 w-4 mr-2" />
                              <span>Asset Library</span>
                            </TabsTrigger>
                        </TabsList>
                        <TabsContent value="image" className="mt-4">
                          <MarketingImageGenerator 
                              onAssetGenerated={refreshGeneratedAssets}
                              missions={missions}
                          />
                        </TabsContent>
                        <TabsContent value="video" className="mt-4">
                          <BriefingVideoGenerator missionTypes={activeMissionTypes} onAssetGenerated={refreshGeneratedAssets} />
                        </TabsContent>
                        <TabsContent value="library" className="mt-4">
                          <AssetLibrary assets={generatedAssets} />
                        </TabsContent>
                      </Tabs>
                    </div>
                </TabsContent>}

                {safeDashboardVisibility.admin?.settings && <TabsContent value="settings" className="mt-6">
                  <div className="space-y-6">
                      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                          <div>
                              <h1 className="font-headline text-3xl font-bold tracking-wider text-white">
                                  Application Settings
                              </h1>
                              <p className="text-muted-foreground">Manage global branding, defaults, and game systems.</p>
                          </div>
                          <Button onClick={handleSaveChanges} disabled={isSaving}>
                              <Save className="mr-2 h-4 w-4" />
                              {isSaving ? "Saving..." : "Save Changes"}
                          </Button>
                      </header>

                      <div className="grid grid-cols-2 gap-8 items-start">
                        <div className="space-y-8">
                            <SettingsSection title="System & Access" description="Control who sees what and manage admins." icon={Eye}>
                                {isSuperAdmin && (
                                    <div className="space-y-4 mb-6 p-4 border-t">
                                        <h4 className="font-semibold text-foreground">Admin Management</h4>
                                        <div>
                                            <Label>Add New Admin</Label>
                                            <Select onValueChange={handleSetAdmin}>
                                                <SelectTrigger><SelectValue placeholder="Select a player to promote..."/></SelectTrigger>
                                                <SelectContent>
                                                    {regularPlayers.map(p => <SelectItem key={p.id} value={p.id}>{p.codename}</SelectItem>)}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div>
                                            <Label>Current Admins</Label>
                                            <div className="space-y-2 mt-2">
                                                {adminPlayers.map(admin => (
                                                    <div key={admin.id} className="flex justify-between items-center p-2 bg-muted/50 rounded-md">
                                                        <span className="font-medium">{admin.codename}</span>
                                                        <Button variant="destructive" size="xs" onClick={() => handleRemoveAdmin(admin.id)}>Remove</Button>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}
                                <Tabs defaultValue="admin">
                                    <TabsList className="grid w-full grid-cols-2">
                                        <TabsTrigger value="admin">Admin</TabsTrigger>
                                        <TabsTrigger value="player">Player</TabsTrigger>
                                    </TabsList>
                                    <TabsContent value="admin" className="space-y-2 mt-4">
                                        <h4 className="font-bold text-sm text-muted-foreground">Main Tabs</h4>
                                        {Object.entries(safeDashboardVisibility.admin).filter(([k,v]) => typeof v === 'boolean' || typeof v === 'undefined').map(([key, value]) => (
                                            <div key={key} className="flex items-center justify-between p-2 rounded-md border">
                                                <Label htmlFor={`vis-admin-${key}`} className="capitalize">{key}</Label>
                                                <Switch id={`vis-admin-${key}`} checked={!!value} onCheckedChange={(checked) => handleSettingsChange(key, checked, 'dashboardVisibility', 'admin')} />
                                            </div>
                                        ))}
                                        <h4 className="font-bold text-sm text-muted-foreground pt-2">Analytics Components</h4>
                                        {Object.entries(safeDashboardVisibility.admin.analytics || {}).map(([key, value]) => (
                                            <div key={key} className="flex items-center justify-between p-2 rounded-md border">
                                                <Label htmlFor={`vis-admin-analytics-${key}`} className="capitalize">{key === 'financial' ? 'Financial Analytics' : 'Player Leaderboard'}</Label>
                                                <Switch id={`vis-admin-analytics-${key}`} checked={!!value} onCheckedChange={(checked) => handleSettingsChange(key, checked, 'dashboardVisibility', 'admin', 'analytics')} />
                                            </div>
                                        ))}
                                    </TabsContent>
                                    <TabsContent value="player" className="space-y-2 mt-4">
                                         {Object.entries(safeDashboardVisibility.player || {}).map(([key, value]) => (
                                            <div key={key} className="flex items-center justify-between p-2 rounded-md border">
                                                <Label htmlFor={`vis-player-${key}`} className="capitalize">{key.replace(/([A-Z])/g, ' $1')}</Label>
                                                <Switch id={`vis-player-${key}`} checked={!!value} onCheckedChange={(checked) => handleSettingsChange(key, checked, 'dashboardVisibility', 'player')} />
                                            </div>
                                        ))}
                                    </TabsContent>
                                </Tabs>
                            </SettingsSection>
                             <SettingsSection title="Player Rewards" description="Configure automated welcome and loyalty vouchers." icon={Gift}>
                                 <Tabs defaultValue="welcome">
                                    <TabsList className="grid w-full grid-cols-2">
                                        <TabsTrigger value="welcome">Welcome Voucher</TabsTrigger>
                                        <TabsTrigger value="loyalty">Loyalty Program</TabsTrigger>
                                    </TabsList>
                                    <TabsContent value="welcome" className="mt-4 space-y-4">
                                          <div className="flex items-center justify-between rounded-lg border p-3">
                                              <Label htmlFor="welcomeVoucherEnabled" className="flex flex-col space-y-1">
                                                <span>Enable Welcome Voucher</span>
                                              </Label>
                                              <Switch
                                                id="welcomeVoucherEnabled"
                                                checked={settings.welcomeVoucher?.enabled || false}
                                                onCheckedChange={(checked) => handleSettingsChange('enabled', checked, 'welcomeVoucher')}
                                              />
                                          </div>
                                          <div>
                                              <Label htmlFor="welcomeDiscountType">Discount Type</Label>
                                              <Select value={settings.welcomeVoucher?.discountType || 'percentage'} onValueChange={(value) => handleSettingsChange('discountType', value, 'welcomeVoucher')}>
                                                  <SelectTrigger><SelectValue/></SelectTrigger>
                                                  <SelectContent>
                                                      <SelectItem value="percentage">Percentage (%)</SelectItem>
                                                      <SelectItem value="fixed">Fixed Amount (R)</SelectItem>
                                                  </SelectContent>
                                              </Select>
                                          </div>
                                          <div>
                                              <Label htmlFor="welcomeDiscountValue">Discount Value</Label>
                                              <Input id="welcomeDiscountValue" type="number" value={settings.welcomeVoucher?.discountValue || 15} onChange={(e) => handleSettingsChange('discountValue', Number(e.target.value), 'welcomeVoucher')} />
                                          </div>
                                    </TabsContent>
                                    <TabsContent value="loyalty" className="mt-4 space-y-4">
                                        <div className="flex items-center justify-between rounded-lg border p-3">
                                            <Label htmlFor="loyaltyEnabled" className="flex flex-col space-y-1">
                                                <span>Enable Program</span>
                                            </Label>
                                            <Switch
                                                id="loyaltyEnabled"
                                                checked={settings.loyaltyProgram?.enabled || false}
                                                onCheckedChange={(checked) => handleSettingsChange('enabled', checked, 'loyaltyProgram')}
                                            />
                                        </div>
                                        <div>
                                            <Label htmlFor="loyaltyMissions">Missions to Attend for Reward</Label>
                                            <Input id="loyaltyMissions" type="number" value={settings.loyaltyProgram?.missions || 5} onChange={(e) => handleSettingsChange('missions', Number(e.target.value), 'loyaltyProgram')} />
                                        </div>
                                        <div>
                                            <Label htmlFor="loyaltyDiscount">Reward Discount (%)</Label>
                                            <Input id="loyaltyDiscount" type="number" value={settings.loyaltyProgram?.discount || 30} onChange={(e) => handleSettingsChange('discount', Number(e.target.value), 'loyaltyProgram')} />
                                        </div>
                                    </TabsContent>
                                </Tabs>
                             </SettingsSection>
                             <SettingsSection title="Invoice & Documents" description="Manage details for invoices, quotes and payment." icon={FileText}>
                                <Button onClick={() => setIsInvoiceGeneratorOpen(true)} className="w-full mb-4">
                                    <FileText className="mr-2" />
                                    Open Document Generator
                                </Button>
                                <Button asChild className="w-full">
                                    <Link href="/admin/yoco">
                                        <CreditCard className="mr-2" />
                                        Configure Yoco Keys
                                    </Link>
                                </Button>
                             </SettingsSection>
                             <SettingsSection title="Sponsorships" description="Manage your organization's sponsors and partners." icon={Handshake}>
                                  <ManageSponsors
                                      sponsors={sponsors}
                                      onAdd={handleAddSponsor}
                                      onDelete={handleDeleteSponsor}
                                  />
                              </SettingsSection>
                        </div>
                        <div className="space-y-8">
                             <SettingsSection title="Company Details" description="Manage your organization's brand and contact information." icon={Building}>
                                  <div className="space-y-4">
                                      <div className="grid grid-cols-2 gap-4">
                                        <Input id="companyName" placeholder="Company Name" value={settings.companyName || ''} onChange={(e) => handleSettingsChange('companyName', e.target.value)} />
                                        <Input id="companySlogan" placeholder="Slogan / Tagline" value={settings.companySlogan || ''} onChange={(e) => handleSettingsChange('companySlogan', e.target.value)} />
                                      </div>
                                      <div className="grid grid-cols-2 gap-4">
                                        <Input id="vatNumber" placeholder="VAT Number (Optional)" value={settings.vatNumber || ''} onChange={(e) => handleSettingsChange('vatNumber', e.target.value)} />
                                        <Input id="registrationNumber" placeholder="Registration Number (Optional)" value={settings.registrationNumber || ''} onChange={(e) => handleSettingsChange('registrationNumber', e.target.value)} />
                                      </div>
                                      <Textarea id="companyAddress" placeholder="Address" value={settings.address || ''} onChange={(e) => handleSettingsChange('address', e.target.value)} rows={3} />
                                      <div className="grid grid-cols-2 gap-4">
                                        <Input id="companyPhone" placeholder="Phone" value={settings.phone || ''} onChange={(e) => handleSettingsChange('phone', e.target.value)} />
                                        <Input id="companyEmail" type="email" placeholder="Email" value={settings.email || ''} onChange={(e) => handleSettingsChange('email', e.target.value)} />
                                      </div>
                                      <Label htmlFor="logoUpload">Company Logo</Label>
                                      <Input id="logoUpload" type="file" onChange={(e) => e.target.files?.[0] && handleLogoUpload(e.target.files[0])} disabled={isSaving}/>
                                      {settings.logoUrl && <img src={settings.logoUrl} alt="logo" className="w-24 h-auto mt-2 rounded-md"/>}
                                  
                                      <div className="border-t pt-4 space-y-4">
                                        <h4 className="font-semibold text-foreground">Banking Details</h4>
                                        <Input id="bankName" placeholder="Bank Name" value={settings.bankName || ''} onChange={(e) => handleSettingsChange('bankName', e.target.value)} />
                                        <Input id="accountHolder" placeholder="Account Holder" value={settings.accountHolder || ''} onChange={(e) => handleSettingsChange('accountHolder', e.target.value)} />
                                        <Input id="accountNumber" placeholder="Account Number" value={settings.accountNumber || ''} onChange={(e) => handleSettingsChange('accountNumber', e.target.value)} />
                                        <Input id="paymentReference" placeholder="Default Payment Reference" value={settings.paymentReference || ''} onChange={(e) => handleSettingsChange('paymentReference', e.target.value)} />
                                      </div>
                                  </div>
                              </SettingsSection>
                             <SettingsSection title="Social Links" description="Set the URLs for your social media pages." icon={Share2}>
                                <div className="space-y-4">
                                    <div><Label htmlFor="socialFacebook">Facebook URL</Label><Input id="socialFacebook" placeholder="https://facebook.com/your-page" value={settings.socialFacebook || ''} onChange={(e) => handleSettingsChange('socialFacebook', e.target.value)} /></div>
                                    <div><Label htmlFor="socialInstagram">Instagram URL</Label><Input id="socialInstagram" placeholder="https://instagram.com/your-handle" value={settings.socialInstagram || ''} onChange={(e) => handleSettingsChange('socialInstagram', e.target.value)} /></div>
                                    <div><Label htmlFor="socialTikTok">TikTok URL</Label><Input id="socialTikTok" placeholder="https://tiktok.com/@your-handle" value={settings.socialTikTok || ''} onChange={(e) => handleSettingsChange('socialTikTok', e.target.value)} /></div>
                                    <div><Label htmlFor="socialYouTube">YouTube URL</Label><Input id="socialYouTube" placeholder="https://youtube.com/your-channel" value={settings.socialYouTube || ''} onChange={(e) => handleSettingsChange('socialYouTube', e.target.value)} /></div>
                                    <div><Label htmlFor="socialWhatsApp">WhatsApp Group/Channel URL</Label><Input id="socialWhatsApp" placeholder="https://chat.whatsapp.com/your-group" value={settings.socialWhatsApp || ''} onChange={(e) => handleSettingsChange('socialWhatsApp', e.target.value)} /></div>
                                    <div><Label htmlFor="socialTwitter">Twitter/X URL</Label><Input id="socialTwitter" placeholder="https://x.com/your-handle" value={settings.socialTwitter || ''} onChange={(e) => handleSettingsChange('socialTwitter', e.target.value)} /></div>
                                    <div><Label htmlFor="socialArena">Bosjol Arena URL</Label><Input id="socialArena" placeholder="URL for Bosjol Arena page" value={settings.socialArena || ''} onChange={(e) => handleSettingsChange('socialArena', e.target.value)} /></div>
                                </div>
                            </SettingsSection>
                             <SettingsSection title="Game Systems" description="Set core rules and rank progression." icon={Gavel}>
                                 <Label htmlFor="universalRules">Universal Rules</Label>
                                 <Textarea
                                      id="universalRules"
                                      value={settings.universalRules || ''}
                                      onChange={(e) => handleSettingsChange('universalRules', e.target.value)}
                                      rows={6}
                                      placeholder="Enter rules that apply to all games..."
                                  />
                                   <div className="border-t pt-4 mt-4">
                                        <h4 className="font-semibold text-foreground mb-2">Rank System</h4>
                                        <Button onClick={() => setIsAddRankDialogOpen(true)} className="w-full mb-4">
                                            <Plus/> Add New Rank
                                        </Button>
                                         <div className="max-h-[40vh] overflow-y-auto space-y-2 pr-2">
                                            {ranks.sort((a,b) => a.xp - b.xp).map(rank => (
                                                <div key={rank.id} className="p-2 border rounded-md bg-muted/30 space-y-2">
                                                    <div className="flex items-center gap-2">
                                                        <RankIcon rankName={rank.name} rank={rank} className="w-12 h-12 flex-shrink-0" />
                                                        <div className="flex-grow">
                                                            <Input value={rank.name} onChange={(e) => handleRankChange(rank.id!, 'name', e.target.value)} className="h-8 font-bold" />
                                                            <Input type="number" value={rank.xp} onChange={(e) => handleRankChange(rank.id!, 'xp', Number(e.target.value))} className="h-8 mt-1 text-xs" />
                                                        </div>
                                                        <div className="flex flex-col gap-1">
                                                            <Input type="file" id={`rank-img-${rank.id}`} className="hidden" onChange={(e) => e.target.files?.[0] && handleRankImageUpload(rank.id!, e.target.files[0])} />
                                                            <Label htmlFor={`rank-img-${rank.id}`} className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-7 px-2 text-xs bg-secondary text-secondary-foreground hover:bg-secondary/80 cursor-pointer">
                                                                Upload
                                                            </Label>
                                                            <Button size="xs" variant="destructive" onClick={() => handleRankChange(rank.id!, 'imageUrl', null)}>
                                                                Remove
                                                            </Button>
                                                        </div>
                                                    </div>
                                                     <div className="space-y-2 pt-2 border-t border-muted">
                                                        <Label className="text-xs">Perks</Label>
                                                        {(rank.perks || []).map((perk, i) => (
                                                            <div key={i} className="flex items-center gap-2">
                                                                <p className="text-sm flex-grow bg-background/50 px-2 py-1 rounded-sm">{perk}</p>
                                                                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleRemovePerk(rank.id!, i)}><X size={14}/></Button>
                                                            </div>
                                                        ))}
                                                        <div className="flex items-center gap-2">
                                                            <Input 
                                                                placeholder="Add a new perk..." 
                                                                value={perkInputs[rank.id!] || ''}
                                                                onChange={(e) => setPerkInputs(p => ({...p, [rank.id!]: e.target.value}))}
                                                                onKeyDown={(e) => { if(e.key === 'Enter') handleAddPerk(rank.id!)}}
                                                                className="h-8 text-sm"
                                                            />
                                                            <Button size="sm" onClick={() => handleAddPerk(rank.id!)}>Add</Button>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                   </div>
                              </SettingsSection>
                        </div>
                      </div>
                  </div>
                </TabsContent>}
              </Tabs>
          </main>
          <MobileFooterNav 
              sections={navSections.filter(section => safeDashboardVisibility.admin?.[section.id as keyof typeof safeDashboardVisibility.admin])}
              activeSection={initialTab}
          />
        </div>
        <InvoiceGenerator
            isOpen={isInvoiceGeneratorOpen}
            onOpenChange={setIsInvoiceGeneratorOpen}
            settings={settings}
        />
        <Dialog open={isAddRankDialogOpen} onOpenChange={setIsAddRankDialogOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add New Rank</DialogTitle>
                    <DialogDescription>Create a new rank for your players to achieve.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                    <div>
                        <Label htmlFor="newRankName">Rank Name</Label>
                        <Input id="newRankName" value={newRankData.name} onChange={(e) => setNewRankData(p => ({ ...p, name: e.target.value }))} />
                    </div>
                    <div>
                        <Label htmlFor="newRankXp">XP Required</Label>
                        <Input id="newRankXp" type="number" value={newRankData.xp} onChange={(e) => setNewRankData(p => ({ ...p, xp: Number(e.target.value) }))} />
                    </div>
                     <div>
                        <Label htmlFor="newRankImage">Custom Badge (Optional)</Label>
                        <Input id="newRankImage" type="file" onChange={(e) => setNewRankData(p => ({ ...p, imageFile: e.target.files?.[0] || null }))} />
                    </div>
                </div>
                <DialogFooter>
                    <DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose>
                    <Button onClick={handleAddRank} disabled={isSaving}>
                        {isSaving ? "Saving..." : "Add Rank"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
      </>
  );

    


