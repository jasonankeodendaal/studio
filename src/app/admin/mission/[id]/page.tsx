
"use client";

import * as React from "react";
import Image from "next/image";
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MissionHeader } from "@/components/admin/mission/mission-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MissionInfoCard } from "@/components/admin/mission/mission-info-card";
import { RegisteredPlayers, type RegisteredPlayer } from "@/components/admin/mission/registered-players";
import { AssignXpDialog } from "@/components/admin/assign-xp-dialog";
import { RegisterPlayerDialog } from "@/components/admin/mission/register-player-dialog";
import { MissionType, Theme } from "@/components/admin/manage-mission-types";
import { doc, onSnapshot, collection, getDocs, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import type { Mission, Player } from "@/lib/types";
import { updatePlayerXP } from "@/services/playerService";

export default function MissionControlPage() {
    const router = useRouter();
    const params = useParams();
    const missionId = params.id as string;

    const [mission, setMission] = React.useState<Mission | null>(null);
    const [players, setPlayers] = React.useState<Player[]>([]);
    const [missionTypes, setMissionTypes] = React.useState<MissionType[]>([]);
    const [missionThemes, setMissionThemes] = React.useState<Theme[]>([]);
    
    const [selectedPlayer, setSelectedPlayer] = React.useState<Player | null>(null);
    const [isXpDialogOpen, setIsXpDialogOpen] = React.useState(false);
    const [isRegisterDialogOpen, setIsRegisterDialogOpen] = React.useState(false);

    React.useEffect(() => {
        if (!missionId) return;

        const missionDocRef = doc(db, "missions", missionId);
        const unsubMission = onSnapshot(missionDocRef, (doc) => {
            setMission({ id: doc.id, ...doc.data() } as Mission);
        });

        const fetchPlayers = async () => {
            const playersSnapshot = await getDocs(collection(db, "players"));
            setPlayers(playersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Player)));
        };

        const fetchConfigs = async () => {
            const typesSnapshot = await getDocs(collection(db, "missionTypes"));
            setMissionTypes(typesSnapshot.docs.map(doc => doc.data() as MissionType));
            
            const themesSnapshot = await getDocs(collection(db, "missionThemes"));
            setMissionThemes(themesSnapshot.docs.map(doc => doc.data() as Theme));
        };
        
        fetchPlayers();
        fetchConfigs();

        return () => {
            unsubMission();
        };
    }, [missionId]);

    const handleMissionStatusChange = async (newStatus: "Upcoming" | "Active" | "Completed") => {
        if (!mission) return;
        const missionDocRef = doc(db, "missions", missionId);
        await updateDoc(missionDocRef, { status: newStatus });
    };

    const handleOpenXpDialog = (player: Player) => {
        setSelectedPlayer(player);
        setIsXpDialogOpen(true);
    };

    const handleAssignXp = async (playerId: string, xpToAdd: number, currentXp: number) => {
        await updatePlayerXP(playerId, currentXp + xpToAdd);
    };

    const handleRegisterPlayer = async (registration: RegisteredPlayer) => {
        if (!mission || !mission.registeredPlayers) return;
        const missionDocRef = doc(db, "missions", missionId);
        await updateDoc(missionDocRef, {
            registeredPlayers: [...mission.registeredPlayers, registration]
        });
    };

    const handleRemovePlayer = async (playerId: string) => {
        if (!mission || !mission.registeredPlayers) return;
        const missionDocRef = doc(db, "missions", missionId);
        await updateDoc(missionDocRef, {
            registeredPlayers: mission.registeredPlayers.filter(p => p.id !== playerId)
        });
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
                    onAssignXp={(xp) => handleAssignXp(selectedPlayer.id, xp, selectedPlayer.xp)}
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
        </>
    );
}
