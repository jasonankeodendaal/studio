
"use client";

import * as React from "react";
import { useParams, useRouter } from 'next/navigation';
import { missions as allMissions, players as allPlayers } from "@/lib/mock-data";
import type { Mission, Player } from "@/lib/mock-data";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MissionHeader } from "@/components/admin/mission/mission-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MissionInfoCard } from "@/components/admin/mission/mission-info-card";
import { RegisteredPlayers } from "@/components/admin/mission/registered-players";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { AssignXpDialog } from "@/components/admin/assign-xp-dialog";
import { MissionType, Theme } from "@/components/admin/manage-mission-types";

export default function MissionControlPage() {
    const router = useRouter();
    const params = useParams();
    const missionId = params.id as string;

    const [missions, setMissions] = useLocalStorage<Mission[]>("missions", allMissions);
    const [players, setPlayers] = useLocalStorage<Player[]>("players", allPlayers);
    const [mission, setMission] = React.useState<Mission | null>(null);

    const [missionTypes] = useLocalStorage<MissionType[]>('missionTypes', []);
    const [missionThemes] = useLocalStorage<Theme[]>('missionThemes', []);
    
    const [selectedPlayer, setSelectedPlayer] = React.useState<Player | null>(null);
    const [isXpDialogOpen, setIsXpDialogOpen] = React.useState(false);

    React.useEffect(() => {
        const foundMission = missions.find(m => m.id === missionId) || null;
        setMission(foundMission);
    }, [missionId, missions]);

    const handleMissionStatusChange = (newStatus: "Upcoming" | "Active" | "Completed") => {
        if (!mission) return;
        const updatedMission = { ...mission, status: newStatus };
        setMission(updatedMission);

        const updatedMissions = missions.map(m => m.id === missionId ? updatedMission : m);
        setMissions(updatedMissions);
    };

    const handleOpenXpDialog = (player: Player) => {
        setSelectedPlayer(player);
        setIsXpDialogOpen(true);
    };

    const handleAssignXp = (playerId: string, xpToAdd: number) => {
        setPlayers(prevPlayers => 
          prevPlayers.map(p => 
            p.id === playerId ? { ...p, xp: p.xp + xpToAdd } : p
          )
        );
    };

    if (!mission) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin" />
                <p className="ml-4">Loading mission data...</p>
            </div>
        );
    }
    
    const registeredPlayers = players;

    return (
        <>
            <div className="min-h-screen bg-background text-foreground p-4 md:p-8">
                <Button variant="outline" size="sm" onClick={() => router.push('/admin')} className="mb-6">
                    <ArrowLeft />
                    Back to Dashboard
                </Button>
                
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
                        <RegisteredPlayers players={registeredPlayers} onAssignXpClick={handleOpenXpDialog} />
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
        </>
    );
}
