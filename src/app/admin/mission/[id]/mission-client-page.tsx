
"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MissionHeader } from "@/components/admin/mission/mission-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MissionInfoCard } from "@/components/admin/mission/mission-info-card";
import { RegisteredPlayers, type RegisteredPlayer } from "@/components/admin/mission/registered-players";
import { AssignXpDialog } from "@/components/admin/assign-xp-dialog";
import { RegisterPlayerDialog } from "@/components/admin/mission/register-player-dialog";
import { MissionType, Theme } from "@/components/admin/manage-mission-types";
import type { Mission, Player } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { AddMissionForm } from "@/components/admin/add-mission-form";
import { LocationType } from "../../page";
import { TrackDeathDialog } from "@/components/admin/mission/track-death-dialog";
import { collection, doc, onSnapshot, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { updateMission, updateMissionStatus, registerPlayer, removePlayer, updatePlayerXP, addMissionLogEvent, finalizeScores as finalizeScoresService } from "@/services/missionService";
import { addMission as cloneMissionService } from "@/services/missionService";
import { MissionLog, type MissionLogEvent } from "@/components/admin/mission/mission-log";


export default function MissionClientPage({ missionId }: { missionId: string }) {
    const router = useRouter();
    const { toast } = useToast();
    
    const [mission, setMission] = React.useState<Mission | null>(null);
    const [players, setPlayers] = React.useState<Player[]>([]);
    const [missionTypes, setMissionTypes] = React.useState<MissionType[]>([]);
    const [missionThemes, setMissionThemes] = React.useState<Theme[]>([]);
    const [locations, setLocations] = React.useState<LocationType[]>([]);
    const [missionLog, setMissionLog] = React.useState<MissionLogEvent[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);

    const [selectedPlayer, setSelectedPlayer] = React.useState<Player | null>(null);
    const [isXpDialogOpen, setIsXpDialogOpen] = React.useState(false);
    const [isRegisterDialogOpen, setIsRegisterDialogOpen] = React.useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = React.useState(false);
    const [isDeathDialogOpen, setIsDeathDialogOpen] = React.useState(false);

    React.useEffect(() => {
        setIsLoading(true);
        const unsubscribes = [
            onSnapshot(doc(db, "missions", missionId), (doc) => {
                if (doc.exists()) {
                    setMission({ id: doc.id, ...doc.data() } as Mission);
                } else {
                    toast({ variant: "destructive", title: "Error", description: "Mission not found." });
                    router.push('/admin');
                }
            }),
            onSnapshot(collection(db, "players"), (snapshot) => {
                setPlayers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Player)));
            }),
            onSnapshot(collection(db, "missionTypes"), (snapshot) => {
                setMissionTypes(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MissionType)));
            }),
            onSnapshot(collection(db, "missionThemes"), (snapshot) => {
                setMissionThemes(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Theme)));
            }),
            onSnapshot(collection(db, "locations"), (snapshot) => {
                setLocations(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LocationType)));
            }),
             onSnapshot(query(collection(db, "missionLogs"), where("missionId", "==", missionId)), (snapshot) => {
                const logs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MissionLogEvent))
                    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
                setMissionLog(logs);
            })
        ];

        Promise.all(unsubscribes).then(() => setIsLoading(false)).catch(() => setIsLoading(false));

        return () => unsubscribes.forEach(unsub => unsub());
    }, [missionId, router, toast]);

    const handleMissionStatusChange = async (newStatus: "Upcoming" | "Active" | "Completed") => {
        try {
            await updateMissionStatus(missionId, newStatus);
            toast({ title: "Status Updated", description: `Mission is now ${newStatus}.` });
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to update mission status." });
        }
    };

    const handleOpenXpDialog = (player: Player) => {
        setSelectedPlayer(player);
        setIsXpDialogOpen(true);
    };

    const handleAssignXp = async (playerId: string, xpToAdd: number, actions: { name: string, quantity: number, value: number }[]) => {
        const player = players.find(p => p.id === playerId);
        if (!player) return;

        try {
            await updatePlayerXP(playerId, player.xp + xpToAdd);

            const newLogEvents: Omit<MissionLogEvent, 'id'>[] = actions
                .filter(a => a.value !== 0 && a.quantity > 0)
                .map(a => ({
                    missionId,
                    type: a.value > 0 ? 'achievement' : 'elimination',
                    message: a.name === "Times Eliminated" ? `Eliminated ${a.quantity} time(s)` : `${a.name} (${a.quantity > 1 ? `x${a.quantity}` : `+${a.value * a.quantity}`})`,
                    timestamp: new Date().toISOString(),
                    playerCodename: player.codename,
                    xpChange: a.value * a.quantity
                }));
            
            await Promise.all(newLogEvents.map(log => addMissionLogEvent(log)));

            toast({ title: "XP Assigned!", description: `${xpToAdd} XP has been awarded to ${player.codename}.` });
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to assign XP." });
        }
    };

    const handleTrackDeath = async (playerId: string) => {
        if (!mission) return;

        const player = players.find(p => p.id === playerId);
        if (!player) return;
        
        try {
            const newLogEvent: Omit<MissionLogEvent, 'id'> = {
                missionId,
                type: 'elimination',
                message: `Eliminated`,
                timestamp: new Date().toISOString(),
                playerCodename: player.codename,
                xpChange: -mission.deathPenalty,
                playerId: player.id 
            };
            await addMissionLogEvent(newLogEvent);
            toast({ title: "Elimination Logged", description: `${player.codename} was eliminated. Penalty will be applied upon mission completion.` });
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to log elimination." });
        }
    };

    const handleFinalizeScores = async () => {
        if (!mission) return;
        try {
            await finalizeScoresService(missionId, mission.deathPenalty);
            toast({ title: "Scores Finalized!", description: "All elimination penalties have been applied to player XP." });
        } catch (error) {
             toast({ variant: "destructive", title: "Error", description: "Failed to finalize scores." });
        }
    };

    const handleRegisterPlayer = async (registration: RegisteredPlayer) => {
        try {
            await registerPlayer(missionId, registration);
            toast({ title: "Player Registered" });
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to register player." });
        }
    };

    const handleRemovePlayer = async (playerId: string) => {
        try {
            await removePlayer(missionId, playerId);
            toast({ title: "Player Removed", variant: "destructive" });
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to remove player." });
        }
    };

    const handleEditMission = async (updatedMissionData: Omit<Mission, 'id'>) => {
         try {
            await updateMission(missionId, updatedMissionData);
            toast({ title: "Mission Updated", description: "The mission details have been saved." });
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

    const handleDeleteMission = () => {
        // This should be handled on the main admin page to avoid sync issues.
        // A redirect will trigger a re-fetch there.
        router.push('/admin');
    };

    if (isLoading || !mission) {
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
                    locations={locations.map(l => l.name)}
                    onMissionSubmit={handleEditMission}
                    mission={mission}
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
        </>
    );
}
