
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
import type { Mission, Player } from "@/lib/types";
import { doc, onSnapshot, collection, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { updatePlayerXP } from "@/services/playerService";

export default function MissionControlPage() {
    const router = useRouter();
    const params = useParams();
    const missionId = params.id as string;

    const [mission, setMission] = React.useState<Mission | null>(null);
    const [players, setPlayers] = React.useState<Player[]>([]);
    const [missionTypes, setMissionTypes] = React.useState<MissionType[]>([]);
    const [missionThemes, setMissionThemes] = React.useState<Theme[]>([]);
    const [loading, setLoading] = React.useState(true);

    const [selectedPlayer, setSelectedPlayer] = React.useState<Player | null>(null);
    const [isXpDialogOpen, setIsXpDialogOpen] = React.useState(false);
    const [isRegisterDialogOpen, setIsRegisterDialogOpen] = React.useState(false);

    React.useEffect(() => {
        if (!missionId) return;

        const unsubscribes = [
            onSnapshot(doc(db, "missions", missionId), (doc) => {
                if (doc.exists()) {
                    setMission({ id: doc.id, ...doc.data() } as Mission);
                }
                setLoading(false);
            }),
            onSnapshot(collection(db, 'players'), (snapshot) => 
                setPlayers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Player)))
            ),
            onSnapshot(collection(db, 'missionTypes'), (snapshot) => 
                setMissionTypes(snapshot.docs.map(doc => ({ id: doc.id, name: doc.id, ...doc.data() } as MissionType)))
            ),
            onSnapshot(collection(db, 'missionThemes'), (snapshot) => 
                setMissionThemes(snapshot.docs.map(doc => ({ id: doc.id, name: doc.id, ...doc.data() } as Theme)))
            )
        ];

        return () => unsubscribes.forEach(unsub => unsub());

    }, [missionId]);

    const handleMissionStatusChange = async (newStatus: "Upcoming" | "Active" | "Completed") => {
        if (!mission) return;
        const missionRef = doc(db, "missions", mission.id);
        await updateDoc(missionRef, { status: newStatus });
    };

    const handleOpenXpDialog = (player: Player) => {
        setSelectedPlayer(player);
        setIsXpDialogOpen(true);
    };

    const handleAssignXp = async (playerId: string, xpToAdd: number) => {
        const player = players.find(p => p.id === playerId);
        if (!player) return;
        await updatePlayerXP(playerId, player.xp + xpToAdd);
    };

    const handleRegisterPlayer = async (registration: RegisteredPlayer) => {
        if (!mission) return;
        const currentRegistered = mission.registeredPlayers || [];
        const missionRef = doc(db, "missions", mission.id);
        await updateDoc(missionRef, {
            registeredPlayers: [...currentRegistered, registration]
        });
    };

    const handleRemovePlayer = async (playerId: string) => {
        if (!mission || !mission.registeredPlayers) return;
        const missionRef = doc(db, "missions", mission.id);
        await updateDoc(missionRef, {
            registeredPlayers: mission.registeredPlayers.filter(p => p.id !== playerId)
        });
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin" />
                <p className="ml-4">Loading mission data...</p>
            </div>
        );
    }

    if (!mission) {
         return (
            <div className="flex items-center justify-center min-h-screen">
                <p>Mission not found.</p>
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
                    onAssignXp={handleAssignXp}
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
