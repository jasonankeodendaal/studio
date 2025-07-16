
"use client";

import * as React from "react";
import Image from "next/image";
import { useParams, useRouter } from 'next/navigation';
import type { Mission, Player, RegisteredPlayer } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowLeft, Calendar, MapPin, User, Tag, Shield, Gem, MinusCircle, UserPlus, CheckCircle, Axe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getMissions, getPlayers, registerPlayer as registerPlayerService } from "@/services/localDataService";

const InfoItem = ({ icon: Icon, label, value }: { icon: React.ElementType, label: string, value: React.ReactNode }) => (
    <div className="flex items-start gap-4">
        <Icon className="h-5 w-5 text-primary mt-1" />
        <div>
            <p className="font-semibold text-foreground">{label}</p>
            <p className="text-sm text-muted-foreground">{value}</p>
        </div>
    </div>
);

const RentalItem = ({ name, price }: { name: string, price: number }) => {
    return (
        <div className="flex items-center justify-between text-sm">
            <p className="text-muted-foreground">{name}</p>
            <p className="font-mono text-foreground">R{price || '0'}</p>
        </div>
    )
};


export default function MissionDetailPage() {
    const params = useParams();
    const router = useRouter();
    const missionId = params.id as string;
    const { toast } = useToast();

    const [missions, setMissions] = React.useState<Mission[]>([]);
    const [players, setPlayers] = React.useState<Player[]>([]);
    const [dataLoaded, setDataLoaded] = React.useState(false);
    const [loggedInPlayerId, setLoggedInPlayerId] = React.useState<string | null>(null);

    React.useEffect(() => {
        const storedPlayerId = sessionStorage.getItem('loggedInPlayerId');
        if (storedPlayerId) {
            setLoggedInPlayerId(storedPlayerId);
        } else {
            router.push('/');
        }
    }, [router]);
    
    React.useEffect(() => {
        if (loggedInPlayerId) {
            Promise.all([getMissions(), getPlayers()]).then(([missionData, playerData]) => {
                setMissions(missionData);
                setPlayers(playerData);
                setDataLoaded(true);
            });
        }
    }, [loggedInPlayerId]);

    const mission = React.useMemo(() => missions.find(m => m.id === missionId), [missions, missionId]);

    React.useEffect(() => {
        if (dataLoaded && !mission) {
            toast({ variant: "destructive", title: "Mission not found" });
            router.push('/missions');
        }
    }, [mission, dataLoaded, router, toast]);


    if (!dataLoaded || !mission || !loggedInPlayerId) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin" />
                <p className="ml-4">Loading mission data...</p>
            </div>
        );
    }

    const isPlayerRegistered = mission.registeredPlayers.some(p => p.id === loggedInPlayerId);
    const hasRentals = mission.availableRentals && mission.availableRentals.length > 0;
    const registeredPlayerDetails = mission.registeredPlayers.map(rp => players.find(p => p.id === rp.id)).filter((p): p is Player => !!p);


    const handleRegister = async () => {
        if (isPlayerRegistered || !loggedInPlayerId) return;

        try {
            const newRegistration: RegisteredPlayer = { 
                id: loggedInPlayerId, 
                rentals: [], // Simplified, full flow would have rental selection
                paymentStatus: 'Unpaid',
                paymentMethod: 'Unspecified',
                totalFee: mission.gameFee, // Base fee, rentals would be added in a more complex flow
            };
            await registerPlayerService(missionId, newRegistration);
            toast({
                title: "Registration Successful!",
                description: `You are now registered for ${mission.name}.`,
            });
            // Manually update state to show immediate feedback
            setMissions(prevMissions => prevMissions.map(m => 
                m.id === missionId 
                ? { ...m, registeredPlayers: [...m.registeredPlayers, newRegistration] }
                : m
            ));
        } catch (error) {
            toast({ variant: "destructive", title: "Registration Failed" });
        }
    }

    return (
        <div className="min-h-screen bg-background text-foreground p-4 md:p-8">
            <Button variant="outline" size="sm" onClick={() => router.push('/missions')} className="mb-6">
                <ArrowLeft />
                Back to Missions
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
            
            <header className="mb-8 text-center">
                 <h1 className="font-headline text-4xl md:text-6xl font-bold tracking-wider">
                    {mission.name}
                </h1>
                <p className="text-muted-foreground text-lg mt-2">Mission Dossier</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Details */}
                <div className="lg:col-span-2 space-y-8">
                    <Card>
                        <CardHeader>
                            <CardTitle className="font-headline text-destructive">Mission Briefing</CardTitle>
                        </CardHeader>
                        <CardContent className="prose prose-invert max-w-none text-muted-foreground whitespace-pre-wrap">
                            {mission.details}
                        </CardContent>
                    </Card>

                     <Card>
                        <CardHeader>
                            <CardTitle className="font-headline text-destructive">Registered Players ({registeredPlayerDetails.length})</CardTitle>
                        </CardHeader>
                        <CardContent>
                           {registeredPlayerDetails.length > 0 ? (
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                {registeredPlayerDetails.map(player => player && (
                                    <div key={player.id} className="flex flex-col items-center gap-2">
                                        <Avatar>
                                            <AvatarImage src={player.avatar} alt={player.codename} data-ai-hint="player avatar" />
                                            <AvatarFallback>{player.codename.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <span className="text-sm font-medium">{player.codename}</span>
                                    </div>
                                ))}
                            </div>
                           ) : (
                            <p className="text-muted-foreground text-center py-4">No players registered yet. Be the first!</p>
                           )}
                        </CardContent>
                    </Card>
                </div>
                {/* Right Column: Info & Actions */}
                <div className="lg:col-span-1 space-y-8">
                     <Card className="sticky top-8">
                        <CardHeader>
                            <CardTitle>Operation Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <InfoItem icon={MapPin} label="Location" value={mission.location} />
                            <InfoItem icon={Calendar} label="Date" value={new Date(mission.date).toLocaleDateString('en-ZA', { year: 'numeric', month: 'long', day: 'numeric' })} />
                            <InfoItem icon={User} label="Event Host" value={mission.commander} />
                            <InfoItem icon={Tag} label="Mission Type" value={mission.missionType} />
                            <InfoItem icon={Shield} label="Mission Theme" value={mission.theme} />
                            <InfoItem icon={Gem} label="Game Fee" value={`R${mission.gameFee}`} />
                            <InfoItem icon={MinusCircle} label="Death Penalty" value={`${mission.deathPenalty} XP`} />

                             {mission.gear && mission.gear.length > 0 && (
                                <div>
                                    <Separator className="my-4" />
                                    <InfoItem
                                        icon={Axe}
                                        label="Required Gear"
                                        value={
                                            <ul className="list-disc pl-5">
                                                {mission.gear.map((item, index) => <li key={index}>{item}</li>)}
                                            </ul>
                                        }
                                    />
                                </div>
                            )}

                            {hasRentals && (
                                <div>
                                    <Separator className="my-4" />
                                    <h4 className="font-semibold mb-2">Gear Rentals</h4>
                                    <div className="space-y-2">
                                        {mission.availableRentals.map(item => (
                                            <RentalItem key={item.itemId} name={item.name} price={item.price} />
                                        ))}
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                     <Card>
                        <CardContent className="p-6">
                            {isPlayerRegistered ? (
                                <Button className="w-full" disabled>
                                    <CheckCircle />
                                    You are Registered
                                </Button>
                            ) : (
                                <Button className="w-full" onClick={handleRegister}>
                                    <UserPlus />
                                    Register for Mission
                                </Button>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
