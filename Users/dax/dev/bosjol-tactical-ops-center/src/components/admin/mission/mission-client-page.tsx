
"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from 'next/navigation';
import useSWR from 'swr';
import { ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MissionHeader } from "@/components/admin/mission/mission-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MissionInfoCard } from "@/components/admin/mission/mission-info-card";
import { RegisteredPlayers } from "@/components/admin/mission/registered-players";
import { AssignXpDialog } from "@/components/admin/assign-xp-dialog";
import { RegisterPlayerDialog } from "@/components/admin/mission/register-player-dialog";
import type { Mission, Player, RegisteredPlayer, MissionLogEvent as MissionLogEventType, MissionType, Theme, LocationType, RequiredGearItem, InventoryItem, Team } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { AddMissionForm } from "@/components/admin/add-mission-form";
import { TrackDeathDialog } from "@/components/admin/mission/track-death-dialog";
import {
    updateMission,
    updateMissionStatus,
    registerPlayer,
    removePlayer,
    updatePlayerXP,
    addMissionLogEvent,
    finalizeScores as finalizeScoresService,
    addMission as cloneMissionService,
    deleteMission,
    togglePlayerPaymentStatus,
    reconcileMissionInventory,
    updateTeamAssignments,
    getMissionById,
    getPlayers,
    getMissionTypes,
    getMissionThemes,
    getLocations,
    getMissionLog,
    getInventory,
    getRequiredGearItems
} from "@/services/localDataService";
import { MissionLog } from "@/components/admin/mission/mission-log";
import { ReconcileInventoryDialog } from "@/components/admin/mission/reconcile-inventory-dialog";
import { AssignTeamsDialog } from "@/components/admin/mission/assign-teams-dialog";

const fetcher = async (id: string) => {
    if (!id) return null;
    const [
      mission,
      players,
      missionTypes,
      missionThemes,
      locations,
      missionLog,
      inventory,
      requiredGearItems
    ] = await Promise.all([
      getMissionById(id),
      getPlayers(),
      getMissionTypes(),
      getMissionThemes(),
      getLocations(),
      getMissionLog(id),
      getInventory(),
      getRequiredGearItems()
    ]);
    return { mission, players, missionTypes, missionThemes, locations, missionLog, inventory, requiredGearItems };
};


export default function MissionClientPage({ 
    mission: initialMission,
    players: initialPlayers,
    missionTypes: initialMissionTypes,
    missionThemes: initialMissionThemes,
    locations: initialLocations,
    missionLog: initialMissionLog,
    inventory: initialInventory,
    requiredGearItems: initialRequiredGearItems,
 }: { 
    mission: Mission | null;
    players: Player[];
    missionTypes: MissionType[];
    missionThemes: Theme[];
    locations: LocationType[];
    missionLog: MissionLogEventType[];
    inventory: InventoryItem[];
    requiredGearItems: RequiredGearItem[];
}) {
    const router = useRouter();
    const { toast } = useToast();
    
    const { data, error, mutate } = useSWR(initialMission?.id, fetcher, { 
        fallbackData: { 
            mission: initialMission, 
            players: initialPlayers,
            missionTypes: initialMissionTypes,
            missionThemes: initialMissionThemes,
            locations: initialLocations,
            missionLog: initialMissionLog,
            inventory: initialInventory,
            requiredGearItems: initialRequiredGearItems
        },
        revalidateOnFocus: true,
    });
    
    const { mission, players, missionTypes, missionThemes, locations, missionLog, inventory, requiredGearItems } = data || {
        mission: initialMission, 
        players: initialPlayers,
        missionTypes: initialMissionTypes,
        missionThemes: initialMissionThemes,
        locations: initialLocations,
        missionLog: initialMissionLog,
        inventory: initialInventory,
        requiredGearItems: initialRequiredGearItems
    };

    const [selectedPlayer, setSelectedPlayer] = React.useState<Player | null>(null);
    const [isXpDialogOpen, setIsXpDialogOpen] = React.useState(false);
    const [isRegisterDialogOpen, setIsRegisterDialogOpen] = React.useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = React.useState(false);
    const [isDeathDialogOpen, setIsDeathDialogOpen] = React.useState(false);
    const [isReconcileDialogOpen, setIsReconcileDialogOpen] = React.useState(false);
    const [isAssignTeamsDialogOpen, setIsAssignTeamsDialogOpen] = React.useState(false);


    React.useEffect(() => {
        if (!mission && !error) {
           return; // Still loading or SWR hasn't kicked in
        }
        if (error || !mission) {
            toast({ variant: "destructive", title: "Error", description: "Mission not found." });
            router.push('/admin');
        }
    }, [mission, error, router, toast]);


    const handleStartMission = async (assignments: { [playerId: string]: Team }) => {
        if (!mission) return;
        try {
            await updateTeamAssignments(mission.id, assignments);
            await updateMissionStatus(mission.id, 'Active');
            toast({ title: "Mission Started!", description: `${mission.name} is now Active.` });
            setIsAssignTeamsDialogOpen(false);
            mutate();
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to start mission." });
        }
    };


    const handleMissionStatusChange = async (newStatus: "Upcoming" | "Active" | "Scoring" | "Completed") => {
        if (!mission) return;
        if (newStatus === "Active") {
            setIsAssignTeamsDialogOpen(true);
            return;
        }

        if (newStatus === "Completed" && mission.status === "Active") {
            setIsReconcileDialogOpen(true);
        } else {
            try {
                await updateMissionStatus(mission.id, newStatus);
                toast({ title: "Status Updated", description: `Mission is now ${newStatus}.` });
                mutate();
            } catch (error) {
                toast({ variant: "destructive", title: "Error", description: "Failed to update mission status." });
            }
        }
    };

     const handleReconcileAndEndMission = async (reconciliationData: { [itemId: string]: { returned: number; damaged: number; lost: number } }) => {
        if (!mission) return;
        try {
            await reconcileMissionInventory(mission.id, reconciliationData);
            await updateMissionStatus(mission.id, 'Scoring');
            toast({ title: "Mission Ended & Inventory Updated!", description: `Mission is now in Scoring phase. Finalize scores to complete.` });
            setIsReconcileDialogOpen(false);
            mutate();
        } catch (error) {
            console.error(error);
            toast({ variant: "destructive", title: "Error", description: "Failed to reconcile inventory or end mission." });
        }
    };


    const handleOpenXpDialog = (player: Player) => {
        setSelectedPlayer(player);
        setIsXpDialogOpen(true);
    };

    const handleAssignXp = async (playerId: string, xpToAdd: number, actions: { name: string, quantity: number, value: number }[]) => {
        if (!mission) return;
        const player = players.find(p => p.id === playerId);
        if (!player) return;

        try {
            await updatePlayerXP(playerId, xpToAdd);

            const newLogEvents: Omit<MissionLogEventType, 'id'>[] = actions
                .filter(a => a.value !== 0 && a.quantity > 0)
                .map(a => ({
                    missionId: mission.id,
                    type: a.value > 0 ? 'achievement' : 'elimination',
                    message: `${a.name} (${a.quantity > 1 ? `x${a.quantity}` : ''}${a.value > 0 ? `+${a.value * a.quantity}` : `${a.value * a.quantity}`})`,
                    timestamp: new Date().toISOString(),
                    playerCodename: player.codename,
                    xpChange: a.value * a.quantity,
                    playerId: player.id
                }));
            
            for (const log of newLogEvents) {
                await addMissionLogEvent(log);
            }

            toast({ title: "XP Assigned!", description: `${xpToAdd > 0 ? '+' : ''}${xpToAdd} XP has been awarded to ${player.codename}.` });
            mutate();
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to assign XP." });
        }
    };

    const handleTrackDeath = async (playerId: string) => {
        if (!mission) return;

        const player = players.find(p => p.id === playerId);
        if (!player) return;
        
        try {
            const newLogEvent: Omit<MissionLogEventType, 'id'> = {
                missionId: mission.id,
                type: 'elimination',
                message: `Eliminated`,
                timestamp: new Date().toISOString(),
                playerCodename: player.codename,
                xpChange: -mission.deathPenalty,
                playerId: player.id 
            };
            await addMissionLogEvent(newLogEvent);
            toast({ title: "Elimination Logged", description: `${player.codename} was eliminated. Penalty will be applied upon mission completion.` });
            mutate();
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to log elimination." });
        }
    };

    const handleFinalizeScores = async () => {
        if (!mission) return;
        try {
            await finalizeScoresService(mission.id);
            await updateMissionStatus(mission.id, 'Completed');
            toast({ title: "Scores Finalized!", description: "Mission is now Complete. All penalties have been applied." });
            mutate();
        } catch (error) {
             toast({ variant: "destructive", title: "Error", description: "Failed to finalize scores." });
        }
    };

    const handleRegisterPlayer = async (registration: RegisteredPlayer, voucherCode?: string) => {
        if (!mission) return;
        try {
            await registerPlayer(mission.id, registration, voucherCode);
            toast({ title: "Player Registered" });
            mutate();
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to register player." });
        }
    };

    const handleRemovePlayer = async (playerId: string) => {
        if (!mission) return;
        try {
            await removePlayer(mission.id, playerId);
            toast({ title: "Player Removed", variant: "destructive" });
            mutate();
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to remove player." });
        }
    };
    
    const handleTogglePayment = async (playerId: string) => {
        if (!mission) return;
        try {
            await togglePlayerPaymentStatus(mission.id, playerId);
            toast({ title: "Payment Status Updated" });
            mutate();
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to update payment status." });
        }
    };

    const handleEditMission = async (updatedMissionData: Omit<Mission, 'id'>) => {
        if (!mission) return;
         try {
            await updateMission(mission.id, updatedMissionData);
            toast({ title: "Mission Updated", description: "The mission details have been saved." });
            setIsEditDialogOpen(false);
            mutate();
        } catch (error)
        {
            toast({ variant: "destructive", title: "Error", description: "Failed to update mission." });
        }
    };

    const handleCloneMission = async () => {
        if (!mission) return;
        const newMissionData: Omit<Mission, 'id'> = {
            ...mission,
            name: `${mission.name} (Copy)`,
            status: "Upcoming",
            registeredPlayers: [],
        };
        try {
            const newMissionId = await cloneMissionService(newMissionData);
            toast({ title: "Mission Cloned!", description: `${newMissionData.name} has been created.` });
            router.push(`/admin/mission/${newMissionId}`);
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to clone mission." });
        }
    };

    const handleDeleteMission = async () => {
        if (!mission) return;
        await deleteMission(mission.id);
        toast({ title: "Mission Deleted", variant: "destructive" });
        router.push('/admin?tab=missions');
    };

    if (!mission) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin" />
                <p className="ml-4">Loading mission data...</p>
            </div>
        );
    }
    
    const registeredPlayerIds = mission.registeredPlayers?.map(p => p.id) || [];
    const availablePlayers = players.filter(p => !registeredPlayerIds.includes(p.id));
    const playersWithDetails = mission.registeredPlayers?.map(rp => {
        const playerInfo = players.find(p => p.id === rp.id);
        return playerInfo ? { ...rp, ...playerInfo } : null;
    }).filter((p): p is Player & RegisteredPlayer => p !== null) || [];

    return (
        <>
            <div className="min-h-screen bg-background text-foreground p-4 md:p-8">
                <Button variant="outline" size="sm" onClick={() => router.push('/admin')} className="mb-6">
                    <ArrowLeft />
                    Back to Dashboard
                </Button>
                
                {mission.imageUrl && (
                    <div className="relative w-full h-64 md:h-96 rounded-lg overflow-hidden mb-8 shadow-lg">
                        <Image
                            src={mission.imageUrl}
                            alt={mission.name}
                            fill
                            className="object-cover"
                            data-ai-hint="airsoft battle"
                        />
                         <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
                    </div>
                )}

                <MissionHeader 
                    mission={mission}
                    onStatusChange={handleMissionStatusChange}
                    onEdit={() => setIsEditDialogOpen(true)}
                    onClone={handleCloneMission}
                    onDelete={handleDeleteMission}
                    onTrackDeath={() => setIsDeathDialogOpen(true)}
                    onFinalizeScores={handleFinalizeScores}
                />

                <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-8">
                        <Card>
                            <CardHeader>
                                <CardTitle className="font-headline text-destructive">Mission Briefing</CardTitle>
                            </CardHeader>
                            <CardContent className="prose prose-invert max-w-none text-muted-foreground whitespace-pre-wrap">
                            {mission.details}
                            </CardContent>
                        </Card>
                        <RegisteredPlayers 
                            players={playersWithDetails} 
                            mission={mission}
                            onAssignXpClick={handleOpenXpDialog}
                            onRegisterClick={() => setIsRegisterDialogOpen(true)}
                            onRemovePlayer={handleRemovePlayer}
                            onTogglePayment={handleTogglePayment}
                        />
                         <MissionLog events={missionLog} />
                    </div>
                    <div className="lg:col-span-1">
                        <MissionInfoCard mission={mission} />
                    </div>
                </div>
            </div>
            {selectedPlayer && mission && (
                <AssignXpDialog
                    isOpen={isXpDialogOpen}
                    onOpenChange={setIsXpDialogOpen}
                    player={selectedPlayer}
                    mission={mission}
                    missionTypes={missionTypes}
                    missionThemes={missionThemes}
                    onAssignXp={handleAssignXp}
                />
            )}
            {mission && (
                 <AddMissionForm
                    isOpen={isEditDialogOpen}
                    onOpenChange={setIsEditDialogOpen}
                    missionTypes={missionTypes}
                    missionThemes={missionThemes}
                    locations={locations}
                    onMissionSubmit={handleEditMission}
                    mission={mission}
                    inventory={inventory}
                    requiredGearItems={requiredGearItems}
                />
            )}
            {mission && (
                <RegisterPlayerDialog
                    isOpen={isRegisterDialogOpen}
                    onOpenChange={setIsRegisterDialogOpen}
                    mission={mission}
                    availablePlayers={availablePlayers}
                    onRegister={handleRegisterPlayer}
                />
            )}
             {mission && (
                <TrackDeathDialog
                    isOpen={isDeathDialogOpen}
                    onOpenChange={setIsDeathDialogOpen}
                    registeredPlayers={playersWithDetails}
                    onConfirm={handleTrackDeath}
                />
            )}
            {mission && (
                 <ReconcileInventoryDialog
                    isOpen={isReconcileDialogOpen}
                    onOpenChange={setIsReconcileDialogOpen}
                    mission={mission}
                    onConfirm={handleReconcileAndEndMission}
                 />
            )}
            {mission && (
                <AssignTeamsDialog
                    isOpen={isAssignTeamsDialogOpen}
                    onOpenChange={setIsAssignTeamsDialogOpen}
                    mission={mission}
                    players={playersWithDetails}
                    onConfirm={handleStartMission}
                />
            )}
        </>
    );
}

    