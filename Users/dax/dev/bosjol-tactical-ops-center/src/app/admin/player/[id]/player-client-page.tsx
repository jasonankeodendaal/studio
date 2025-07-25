
"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from 'next/navigation';
import useSWR, { mutate } from 'swr';
import { ArrowLeft, Award, Ban, BarChart, Calendar, Edit, Gem, Hash, KeyRound, Loader2, Mail, Phone, Shield, User, UserCheck, Swords, History, Shirt, MapPin, LogOut, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import type { Player, Mission, MissionLogEvent, Rank } from "@/lib/types";
import { suspendPlayer, updatePlayer, resetPlayerPin, getPlayers, getMissionLogForPlayer, getMissions, getRanks } from "@/services/localDataService";
import { fileToDataUri } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { EditPlayerForm } from "@/components/admin/edit-player-form";
import { ResetPinDialog } from "@/components/admin/reset-pin-dialog";
import { MissionHistory } from "@/components/dashboard/mission-history";
import { RentalHistory } from "@/components/dashboard/rental-history";
import { PlayerXpHistory } from "@/components/dashboard/player-xp-history";

const InfoItem = ({ icon: Icon, label, value }: { icon: React.ElementType, label: string, value?: React.ReactNode }) => (
    <div className="flex items-start gap-3">
        <Icon className="h-4 w-4 text-muted-foreground mt-1" />
        <div>
            <p className="text-sm font-semibold text-foreground">{label}</p>
            <p className="text-sm text-muted-foreground">{value || 'N/A'}</p>
        </div>
    </div>
);

const fetcher = async (playerId: string) => {
    if (!playerId) return null;
    const [playerData, allPlayersData, missionsData, ranksData, xpLogData] = await Promise.all([
        getPlayers().then(players => players.find(p => p.id === playerId)),
        getPlayers(),
        getMissions(),
        getRanks(),
        getMissionLogForPlayer(playerId)
    ]);
    return { player: playerData, allPlayers: allPlayersData, missions: missionsData, ranks: ranksData, xpLog: xpLogData };
};


export default function PlayerClientPage({ initialPlayer }: { initialPlayer: Player | null }) {
    const router = useRouter();
    const { toast } = useToast();
    
    const { data, error, mutate: mutatePlayerPage } = useSWR(initialPlayer?.id, fetcher, { 
        refreshInterval: 5000,
        fallbackData: { player: initialPlayer, allPlayers: [], missions: [], ranks: [], xpLog: [] }
    });
    
    const player = data?.player;
    const allPlayers = data?.allPlayers || [];
    const missions = data?.missions || [];
    const ranks = data?.ranks || [];
    const xpLog = data?.xpLog || [];

    const [isEditDialogOpen, setIsEditDialogOpen] = React.useState(false);
    const [isPinDialogOpen, setIsPinDialogOpen] = React.useState(false);
    const [isOwnProfile, setIsOwnProfile] = React.useState(false);
    const [isAdmin, setIsAdmin] = React.useState(false);

    React.useEffect(() => {
        if (error || (data && !data.player)) {
            toast({ variant: "destructive", title: "Error", description: "Player not found." });
            router.push('/admin?tab=players');
            return;
        }
    }, [data, error, router, toast]);

    React.useEffect(() => {
        if (player) {
            const storedPlayerId = sessionStorage.getItem('loggedInPlayerId');
            const isSuperAdmin = sessionStorage.getItem('isSuperAdmin') === 'true';

            // Determine if the current user is an admin or super admin
            const loggedInPlayer = allPlayers.find(p => p.id === storedPlayerId);
            const hasAdminRights = isSuperAdmin || loggedInPlayer?.role === 'admin';
            setIsAdmin(hasAdminRights);

            // Determine if the user is viewing their own profile
            const viewingOwnProfile = storedPlayerId === player.id;
            setIsOwnProfile(viewingOwnProfile);
        }
    }, [player, allPlayers]);
    
    if (!player) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin" />
                <p className="ml-4">Loading player data...</p>
            </div>
        );
    }

    const handleToggleSuspend = async () => {
        try {
            await suspendPlayer(player.id);
            toast({ 
                title: `Player ${player.status === 'active' ? 'Suspended' : 'Reactivated'}`, 
                description: `${player.codename} is now ${player.status === 'active' ? 'suspended' : 'active'}.`,
                variant: player.status === 'active' ? "destructive" : "default"
            });
            mutatePlayerPage();
            mutate('players');
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to update player status." });
        }
    };

     const handleEditPlayer = async (updatedPlayerData: Partial<Omit<Player, 'id' | 'avatar'>>, avatarFile?: File) => {
        try {
            let finalAvatarUrl: string | undefined = player.avatar;

            if (avatarFile) {
                toast({ title: "Uploading image..." });
                finalAvatarUrl = await fileToDataUri(avatarFile);
            }

            const finalPlayerData: Partial<Player> = { 
                ...updatedPlayerData,
                avatar: finalAvatarUrl,
            };
            
            await updatePlayer(player.id, finalPlayerData);
            toast({ title: "Player Updated", description: "Your details have been saved." });
            setIsEditDialogOpen(false);
            mutatePlayerPage(); // Revalidate this page's data
            mutate('players'); // Revalidate the global players list for other components
            
        } catch (error) {
            console.error("Failed to edit player:", error);
            toast({ variant: "destructive", title: "Update Failed", description: "Could not save player details." });
        }
    };
    
    const handleResetPin = async (newPin: string) => {
        try {
            await resetPlayerPin(player.id, newPin);
            toast({ title: "PIN Reset Successful", description: `${player.codename}'s PIN has been updated.` });
            setIsPinDialogOpen(false);
            mutatePlayerPage();
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to reset PIN." });
        }
    };

    const currentRank = ranks.find(r => r.name === player.rank);
    const nextRankIndex = ranks.findIndex(r => r.name === player.rank) + 1;
    const nextRank = nextRankIndex < ranks.length ? ranks[nextRankIndex] : null;

    const xpForNextRank = nextRank ? nextRank.xp - (currentRank?.xp || 0) : 0;
    const xpGainedInCurrentRank = player.xp - (currentRank?.xp || 0);
    const progressPercentage = xpForNextRank > 0 ? Math.min((xpGainedInCurrentRank / xpForNextRank) * 100, 100) : 100;
    
    const missionsAttended = missions.filter(m => m.registeredPlayers?.some(rp => rp.id === player.id));


    return (
        <>
            <div className="min-h-screen bg-black text-foreground p-4 md:p-8">
                <Button variant="outline" size="sm" onClick={() => router.back()} className="mb-6">
                    <ArrowLeft />
                    <span className="hidden sm:inline-block ml-2">Back</span>
                </Button>
                
                <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
                    <div className="flex items-center gap-4">
                         <Avatar className="h-24 w-24 border-4 border-primary">
                            <AvatarImage src={player.avatar} alt={player.codename} data-ai-hint="player avatar"/>
                            <AvatarFallback>{player.codename?.charAt(0) ?? '?'}</AvatarFallback>
                        </Avatar>
                        <div>
                            <h1 className="font-headline text-3xl md:text-5xl font-bold tracking-wider">{player.codename}</h1>
                            <p className="text-muted-foreground">{player.fullName}</p>
                            <Badge variant={player.status === 'active' ? 'default' : 'destructive'} className="mt-2">
                                {player.status === 'active' ? 'Active' : 'Suspended'}
                            </Badge>
                        </div>
                    </div>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
                        <Button variant="outline" onClick={() => setIsEditDialogOpen(true)}>
                            <Edit /> <span className="sm:ml-2">Edit Profile</span>
                        </Button>
                        {isAdmin && !isOwnProfile && (
                             <Button variant="secondary" onClick={() => setIsPinDialogOpen(true)}>
                                <KeyRound /> <span className="sm:ml-2">Reset PIN</span>
                            </Button>
                        )}
                        {isAdmin && !isOwnProfile && (
                             <Button variant="destructive" onClick={handleToggleSuspend}>
                                {player.status === 'active' ? <Ban/> : <UserCheck />}
                                <span className="sm:ml-2">{player.status === 'active' ? 'Suspend' : 'Reactivate'}</span>
                            </Button>
                        )}
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column: Stats */}
                    <div className="lg:col-span-1 space-y-8">
                         <Card>
                            <CardHeader>
                                <CardTitle className="font-headline text-destructive flex items-center gap-2">
                                    <BarChart />
                                    Player Stats
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid grid-cols-2 gap-6">
                               <InfoItem icon={Shield} label="Rank" value={player.rank} />
                               <InfoItem icon={Award} label="Total XP" value={player.xp?.toLocaleString() ?? '0'} />
                               <InfoItem icon={Swords} label="Missions Attended" value={missionsAttended.length} />
                               <InfoItem icon={Hash} label="Player Code" value={player.playerCode} />
                            </CardContent>
                            <CardContent>
                                <Separator className="my-4" />
                                <p className="text-sm font-semibold text-foreground mb-2">Progress to {nextRank?.name || 'Max Rank'}</p>
                                <Progress value={progressPercentage} className="mb-1 h-2" />
                                <p className="text-xs text-muted-foreground text-right">
                                    {xpGainedInCurrentRank < 0 ? 0 : xpGainedInCurrentRank.toLocaleString()} / {xpForNextRank.toLocaleString()} XP
                                </p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardTitle>Player Dossier</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <InfoItem icon={Mail} label="Email" value={player.email} />
                                <InfoItem icon={Phone} label="Phone" value={player.phone} />
                                <InfoItem icon={Calendar} label="Age" value={`${player.age} years`} />
                                <InfoItem icon={MapPin} label="Location" value={player.location} />
                                {isOwnProfile ? null : <InfoItem icon={KeyRound} label="Login PIN" value={player.pin ? "••••" : "Not set"} />}
                                <Separator />
                                <InfoItem icon={User} label="Bio" value={player.bio || 'No bio provided.'} />
                            </CardContent>
                        </Card>
                    </div>

                     {/* Right Column: History */}
                    <div className="lg:col-span-2 space-y-8">
                         <MissionHistory missions={missionsAttended} />
                         <RentalHistory missions={missionsAttended} player={player} />
                         <PlayerXpHistory xpLog={xpLog} />
                    </div>
                </div>

            </div>
             <EditPlayerForm
                isOpen={isEditDialogOpen}
                onOpenChange={setIsEditDialogOpen}
                player={player}
                onPlayerSubmit={handleEditPlayer}
                isOwnProfile={isOwnProfile}
                canEditAvatar={isAdmin || isOwnProfile}
            />
            {isAdmin && !isOwnProfile && (
                 <ResetPinDialog
                    isOpen={isPinDialogOpen}
                    onOpenChange={setIsPinDialogOpen}
                    playerCodename={player.codename}
                    onConfirm={handleResetPin}
                />
            )}
        </>
    );
}

