
"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from 'next/navigation';
import { ArrowLeft, Award, Ban, BarChart, Calendar, Edit, Gem, Hash, KeyRound, Loader2, Mail, Phone, Shield, User, UserCheck, Swords, History, Shirt, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import type { Player, Mission } from "@/lib/types";
import { ranks } from "@/lib/mock-data";
import { suspendPlayer, updatePlayer, resetPlayerPin } from "@/services/localDataService";
import { useToast } from "@/hooks/use-toast";
import { EditPlayerForm } from "@/components/admin/edit-player-form";
import { ResetPinDialog } from "@/components/admin/reset-pin-dialog";

const InfoItem = ({ icon: Icon, label, value }: { icon: React.ElementType, label: string, value?: React.ReactNode }) => (
    <div className="flex items-start gap-3">
        <Icon className="h-4 w-4 text-muted-foreground mt-1" />
        <div>
            <p className="text-sm font-semibold text-foreground">{label}</p>
            <p className="text-sm text-muted-foreground">{value || 'N/A'}</p>
        </div>
    </div>
);

type RentalHistoryItem = {
    missionName: string;
    date: string;
    item: string;
    price: number;
};

export default function PlayerClientPage({ player: initialPlayer, missions }: { player: Player | null, missions: Mission[] }) {
    const router = useRouter();
    const { toast } = useToast();
    // Use the initial player data passed from the server
    const [player, setPlayer] = React.useState(initialPlayer);
    const [isEditDialogOpen, setIsEditDialogOpen] = React.useState(false);
    const [isPinDialogOpen, setIsPinDialogOpen] = React.useState(false);


    React.useEffect(() => {
        if (!player) {
            toast({ variant: "destructive", title: "Error", description: "Player not found." });
            router.push('/admin');
        }
    }, [player, router, toast]);

    const handleToggleSuspend = async () => {
        if (!player) return;
        try {
            await suspendPlayer(player.id);
            const newStatus = player.status === 'active' ? 'suspended' : 'active';
            setPlayer(prev => prev ? { ...prev, status: newStatus } : null);
            toast({ 
                title: `Player ${player.status === 'active' ? 'Suspended' : 'Reactivated'}`, 
                description: `${player.codename} is now ${newStatus}.`,
                variant: player.status === 'active' ? "destructive" : "default"
            });
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to update player status." });
        }
    };

     const handleEditPlayer = async (updatedPlayerData: Partial<Omit<Player, 'id' | 'avatar'>>) => {
        if (!player) return;
        try {
            await updatePlayer(player.id, updatedPlayerData);
            setPlayer(prev => prev ? { ...prev, ...updatedPlayerData } : null);
            toast({ title: "Player Updated", description: "The player's details have been saved." });
            setIsEditDialogOpen(false);
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to update player." });
        }
    };
    
    const handleResetPin = async (newPin: string) => {
        if (!player) return;
        try {
            await resetPlayerPin(player.id, newPin);
            setPlayer(prev => prev ? { ...prev, pin: newPin } : null);
            toast({ title: "PIN Reset Successful", description: `${player.codename}'s PIN has been updated.` });
            setIsPinDialogOpen(false);
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to reset PIN." });
        }
    };

    if (!player) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin" />
                <p className="ml-4">Loading player data...</p>
            </div>
        );
    }
    
    const currentRank = ranks.find(r => r.name === player.rank);
    const nextRankIndex = ranks.findIndex(r => r.name === player.rank) + 1;
    const nextRank = nextRankIndex < ranks.length ? ranks[nextRankIndex] : null;

    const xpForNextRank = nextRank ? nextRank.xp - (currentRank?.xp || 0) : 0;
    const xpGainedInCurrentRank = player.xp - (currentRank?.xp || 0);
    const progressPercentage = xpForNextRank > 0 ? Math.min((xpGainedInCurrentRank / xpForNextRank) * 100, 100) : 100;
    
    const missionsAttended = missions.filter(m => m.registeredPlayers?.some(rp => rp.id === player.id));

    const rentalHistory = missionsAttended.flatMap(mission => {
        const registration = mission.registeredPlayers.find(rp => rp.id === player.id);
        if (!registration || !registration.rentals) return [];
        
        const rentals: RentalHistoryItem[] = [];
        const rentalMapping: { [key: string]: string } = {
            guns: 'Gun',
            vests: 'Vest',
            gloves: 'Gloves',
            bbBullets: 'BBs / Ammo',
        };

        (Object.keys(registration.rentals) as Array<keyof typeof registration.rentals>).forEach(key => {
            if (registration.rentals[key] && mission.availableRentals?.find(ar => ar.name === rentalMapping[key])) {
                 const rentalInfo = mission.availableRentals.find(ar => ar.name === rentalMapping[key]);
                if (rentalInfo) {
                    rentals.push({
                        missionName: mission.name,
                        date: mission.date,
                        item: rentalInfo.name,
                        price: rentalInfo.price,
                    });
                }
            }
        });
        return rentals;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return (
        <>
            <div className="min-h-screen bg-background text-foreground p-4 md:p-8">
                <Button variant="outline" size="sm" onClick={() => router.push('/admin?tab=logs')} className="mb-6">
                    <ArrowLeft />
                    <span className="hidden sm:inline-block ml-2">Back to Player Logs</span>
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
                         <Button variant="secondary" onClick={() => setIsPinDialogOpen(true)}>
                            <KeyRound /> <span className="sm:ml-2">Reset PIN</span>
                        </Button>
                        <Button variant="outline" onClick={() => setIsEditDialogOpen(true)}>
                            <Edit /> <span className="sm:ml-2">Edit Player</span>
                        </Button>
                        <Button variant="destructive" onClick={handleToggleSuspend}>
                            {player.status === 'active' ? <Ban/> : <UserCheck />}
                            <span className="sm:ml-2">{player.status === 'active' ? 'Suspend' : 'Reactivate'}</span>
                        </Button>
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
                                <InfoItem icon={KeyRound} label="Login PIN" value={player.pin ? "••••" : "Not set"} />
                                <Separator />
                                <InfoItem icon={User} label="Bio" value={player.bio || 'No bio provided.'} />
                            </CardContent>
                        </Card>
                    </div>

                     {/* Right Column: History */}
                    <div className="lg:col-span-2 space-y-8">
                         <Card>
                            <CardHeader>
                                <CardTitle className="font-headline text-destructive flex items-center gap-2">
                                    <History />
                                    Mission History
                                </CardTitle>
                                <CardDescription>All missions this player has attended.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                {missionsAttended.length > 0 ? (
                                    <ul className="space-y-3">
                                        {missionsAttended.map(mission => (
                                            <li key={mission.id} className="flex items-center justify-between p-3 rounded-md bg-muted/50 transition-colors hover:bg-muted">
                                                <div>
                                                    <p className="font-semibold">{mission.name}</p>
                                                    <p className="text-xs text-muted-foreground">{new Date(mission.date).toLocaleDateString()}</p>
                                                </div>
                                                <Badge variant={mission.status === 'Completed' ? 'secondary' : 'default'}>{mission.status}</Badge>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="text-muted-foreground text-center py-4">No missions attended yet.</p>
                                )}
                            </CardContent>
                        </Card>
                         <Card>
                            <CardHeader>
                                <CardTitle className="font-headline text-destructive flex items-center gap-2">
                                    <Shirt />
                                    Rental History
                                </CardTitle>
                                <CardDescription>All gear this player has rented.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                {rentalHistory.length > 0 ? (
                                    <ul className="space-y-3">
                                        {rentalHistory.map((rental, index) => (
                                            <li key={index} className="flex items-center justify-between p-3 rounded-md bg-muted/50">
                                                <div>
                                                    <p className="font-semibold">{rental.item}</p>
                                                    <p className="text-xs text-muted-foreground">{rental.missionName} - {new Date(rental.date).toLocaleDateString()}</p>
                                                </div>
                                                <span className="font-mono text-sm">R{rental.price}</span>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="text-muted-foreground text-center py-4">No rental history found.</p>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>

            </div>
             <EditPlayerForm
                isOpen={isEditDialogOpen}
                onOpenChange={setIsEditDialogOpen}
                player={player}
                onPlayerSubmit={handleEditPlayer}
            />
            <ResetPinDialog
                isOpen={isPinDialogOpen}
                onOpenChange={setIsPinDialogOpen}
                playerCodename={player.codename}
                onConfirm={handleResetPin}
            />
        </>
    );
}




    
