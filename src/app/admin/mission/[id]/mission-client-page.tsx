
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
import { useLocalStorage } from "@/hooks/use-local-storage";
import { missions as mockMissions, players as mockPlayers, ranks, missionLog as mockMissionLog } from "@/lib/mock-data";
import { MissionLog, type MissionLogEvent } from "@/components/admin/mission/mission-log";
import { useToast } from "@/hooks/use-toast";
import { AddMissionForm } from "@/components/admin/add-mission-form";
import { LocationType } from "../../page";
import { TrackDeathDialog } from "@/components/admin/mission/track-death-dialog";


const initialMissionTypes: MissionType[] = [
    {
      id: "search-destroy",
      name: "Search & Destroy",
      description: "Classic tactical mission—Team A plants a bomb, Team B defends.",
      rules: ["One life per round.", "Team A must plant and detonate the bomb.", "Team B defuses or eliminates all attackers."],
      xpActions: [ { action: "Planting Bomb", value: 100 }, { action: "Bomb Detonation", value: 250 }, { action: "Defusing Bomb", value: 200 }, { action: "Kill", value: 50 }, { action: "Survived Round", value: 50 },],
    },
    {
      id: "capture-flag",
      name: "Capture the Flag",
      description: "Steal the enemy flag and return it to your base.",
      rules: ["Respawn allowed every 1–2 minutes.", "You must hold the flag for 30 seconds before capture is counted."],
      xpActions: [ { action: "Capturing Flag", value: 300 }, { action: "Returning Flag", value: 150 }, { action: "Flag Carrier Elimination", value: 75 }, { action: "Flag Defense Kill", value: 50 },],
    },
];

const initialMissionThemes: Theme[] = [
    {
      id: 'urban-raid',
      name: "Urban Raid",
      description: "Concrete buildings, tight corridors, plywood \"rooms\", urban props (cars, barrels).",
      rules: ["No full-auto indoors.", "Grenades & smokes allowed.", "3-minute respawn waves.", "Setup Tip: Use spray-painted “breach doors”", "Setup Tip: Set up upstairs sniper windows (ladders/crates)"],
      xpActions: [{ action: "Confirmed kill inside building", value: 50 }, { action: "Room clear leader", value: 100 }]
    },
    {
      id: 'bush-war',
      name: "Bush War Recon (Woodland)",
      description: "Dense bush, trees, hidden trenches, natural cover.",
      rules: ["Stealth kills worth double.", "Hit = go down, must be revived in 3 mins or bleed out.", "Setup Tip: Bury comms boxes / maps for recon targets", "Setup Tip: Ghillie suits encouraged",],
      xpActions: [{ action: "Undetected recon", value: 100 }, { action: "Revive under fire", value: 50 }]
    },
];

const initialLocations = [
    { id: "loc-1", name: "Blackwood Forest", address: "123 Forest Drive", mapUrl: "https://maps.app.goo.gl/", imageUrl: "https://placehold.co/600x400/555555/ffffff.png?text=Forest" },
    { id: "loc-2", name: "Delta Industrial Park", address: "456 Industrial Ave", imageUrl: "https://placehold.co/600x400/555555/ffffff.png?text=Industrial" },
    { id: "loc-3", name: "Aridian Wastes", address: "789 Desert Road", imageUrl: "https://placehold.co/600x400/555555/ffffff.png?text=Desert" },
];


export default function MissionClientPage({ missionId }: { missionId: string }) {
    const router = useRouter();
    const { toast } = useToast();

    const [missions, setMissions] = useLocalStorage<Mission[]>('missions', mockMissions);
    const [players, setPlayers] = useLocalStorage<Player[]>('players', mockPlayers);
    const [missionTypes] = useLocalStorage<MissionType[]>('missionTypes', initialMissionTypes);
    const [missionThemes] = useLocalStorage<Theme[]>('missionThemes', initialMissionThemes);
    const [locations] = useLocalStorage<LocationType[]>('locations', initialLocations);
    
    // Initialize mission log with mock data if it's the specific completed mission
    const initialLog = missionId === 'op-003' ? mockMissionLog : [];
    const [missionLog, setMissionLog] = useLocalStorage<MissionLogEvent[]>(`missionLog-${missionId}`, initialLog);

    const [isMounted, setIsMounted] = React.useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = React.useState(false);
    const [isDeathDialogOpen, setIsDeathDialogOpen] = React.useState(false);

    const mission = missions.find(m => m.id === missionId);

    const [selectedPlayer, setSelectedPlayer] = React.useState<Player | null>(null);
    const [isXpDialogOpen, setIsXpDialogOpen] = React.useState(false);
    const [isRegisterDialogOpen, setIsRegisterDialogOpen] = React.useState(false);

    React.useEffect(() => {
        setIsMounted(true);
    }, []);

    const handleMissionStatusChange = async (newStatus: "Upcoming" | "Active" | "Completed") => {
        setMissions(prev => prev.map(m => m.id === missionId ? { ...m, status: newStatus } : m));
    };

    const handleOpenXpDialog = (player: Player) => {
        setSelectedPlayer(player);
        setIsXpDialogOpen(true);
    };

    const handleAssignXp = async (playerId: string, xpToAdd: number, actions: { name: string, quantity: number, value: number }[]) => {
        setPlayers(prev => prev.map(p => {
            if (p.id === playerId) {
                return { ...p, xp: p.xp + xpToAdd };
            }
            return p;
        }));
        
        const player = players.find(p => p.id === playerId);
        if (!player) return;

        const newLogEvents: MissionLogEvent[] = actions
            .filter(a => a.value !== 0 && a.quantity > 0)
            .map(a => ({
                id: `log-${Date.now()}-${a.name}`,
                type: a.value > 0 ? 'achievement' : 'elimination',
                message: a.name === "Times Eliminated" ? `Eliminated ${a.quantity} time(s)` : `${a.name} (${a.quantity > 1 ? `x${a.quantity}` : `+${a.value * a.quantity}`})`,
                timestamp: new Date().toISOString(),
                playerCodename: player.codename,
                xpChange: a.value * a.quantity
            }));
        
        setMissionLog(prev => [...newLogEvents, ...prev]);

        toast({
            title: "XP Assigned!",
            description: `${xpToAdd} XP has been awarded to ${player.codename}.`,
        });
    };

    const handleTrackDeath = (playerId: string) => {
        if (!mission) return;

        const player = players.find(p => p.id === playerId);
        const penalty = mission.deathPenalty || 10;
        
        if (!player) return;
        
        const newLogEvent: MissionLogEvent = {
            id: `log-${Date.now()}-elimination`,
            type: 'elimination',
            message: `Eliminated`,
            timestamp: new Date().toISOString(),
            playerCodename: player.codename,
            xpChange: -penalty,
            playerId: player.id // Store player ID for final tally
        };

        setMissionLog(prev => [newLogEvent, ...prev]);
        toast({
            title: "Elimination Logged",
            description: `${player.codename} was eliminated. Penalty will be applied upon mission completion.`,
        });
    };

    const handleFinalizeScores = () => {
        if (!mission) return;
        
        const penaltyMap: { [playerId: string]: number } = {};

        // Calculate total penalty for each player from the log
        missionLog.forEach(event => {
            if (event.type === 'elimination' && event.playerId) {
                penaltyMap[event.playerId] = (penaltyMap[event.playerId] || 0) + mission.deathPenalty;
            }
        });

        // Apply penalties
        setPlayers(prevPlayers => {
            return prevPlayers.map(player => {
                if (penaltyMap[player.id]) {
                    const totalPenalty = penaltyMap[player.id];
                    return { ...player, xp: player.xp - totalPenalty };
                }
                return player;
            });
        });

        toast({
            title: "Scores Finalized!",
            description: "All elimination penalties have been applied to player XP.",
        });
    };

    const handleRegisterPlayer = async (registration: RegisteredPlayer) => {
        if (!mission) return;
        setMissions(prevMissions => prevMissions.map(m => {
            if (m.id === missionId) {
                const currentRegistered = m.registeredPlayers || [];
                return { ...m, registeredPlayers: [...currentRegistered, registration] };
            }
            return m;
        }));
    };

    const handleRemovePlayer = async (playerId: string) => {
        if (!mission || !mission.registeredPlayers) return;
        setMissions(prevMissions => prevMissions.map(m => {
            if (m.id === missionId) {
                return { ...m, registeredPlayers: m.registeredPlayers.filter(p => p.id !== playerId) };
            }
            return m;
        }));
    };

    const handleEditMission = (updatedMissionData: Omit<Mission, 'id'>) => {
        setMissions(prev => prev.map(m => m.id === missionId ? { ...m, ...updatedMissionData } : m));
        toast({ title: "Mission Updated", description: "The mission details have been saved." });
    };

    const handleCloneMission = () => {
        if (!mission) return;
        const newMission: Mission = {
            ...mission,
            id: `op-${Date.now()}`,
            name: `${mission.name} (Copy)`,
            status: "Upcoming",
            registeredPlayers: [],
        };
        setMissions(prev => [...prev, newMission]);
        toast({
            title: "Mission Cloned!",
            description: `${newMission.name} has been created.`
        });
        router.push(`/admin/mission/${newMission.id}`);
    };

    const handleDeleteMission = () => {
        setMissions(prev => prev.filter(m => m.id !== missionId));
        toast({
            title: "Mission Deleted",
            variant: "destructive",
        });
        router.push('/admin');
    };

    if (!isMounted) {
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
