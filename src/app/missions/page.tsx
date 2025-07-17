
"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import type { Mission } from "@/lib/types";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, ArrowRight, Home, Loader2, Users } from "lucide-react";
import { getMissions } from "@/services/localDataService";
import { cn } from "@/lib/utils";

export default function MissionsPage() {
    const [missions, setMissions] = React.useState<Mission[]>([]);
    const [dataLoaded, setDataLoaded] = React.useState(false);

    React.useEffect(() => {
        getMissions().then(data => {
            setMissions(data);
            setDataLoaded(true);
        });
    }, []);

    const upcomingMissions = React.useMemo(() => missions.filter(m => m.status === 'Upcoming'), [missions]);
    const featuredMission = upcomingMissions.length > 0 ? upcomingMissions[0] : null;
    const otherMissions = upcomingMissions.slice(1);


    if (!dataLoaded) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-background">
                <Loader2 className="h-8 w-8 animate-spin" />
                <p className="ml-4">Loading missions...</p>
            </div>
        );
    }

    return (
        <div className="relative min-h-screen bg-background text-foreground p-4 md:p-8">
            <div 
                className="absolute inset-0 bg-cover bg-center bg-no-repeat bg-fixed opacity-10"
                style={{ backgroundImage: "url('https://iili.io/FVlDXn9.png')" }}
                data-ai-hint="camo background"
            />
             <div className="absolute inset-0 bg-gradient-to-b from-black/50 to-background" />

            <div className="relative z-10">
                 <header className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="font-headline text-3xl md:text-4xl text-white">MISSION HUB</h1>
                        <p className="text-muted-foreground">Briefing room for all scheduled operations.</p>
                    </div>
                     <Link href="/dashboard">
                        <Button variant="outline" size="sm">
                            <Home className="mr-2 h-4 w-4" /> Go to Dashboard
                        </Button>
                    </Link>
                </header>

                {featuredMission && (
                    <div className="relative mb-12 p-6 md:p-8 rounded-lg overflow-hidden border border-primary/20 bg-card/50 backdrop-blur-sm">
                        <div className="absolute inset-0">
                           {featuredMission.imageUrl && (
                                <Image 
                                    src={featuredMission.imageUrl} 
                                    alt={featuredMission.name} 
                                    fill 
                                    className="object-cover opacity-20"
                                    data-ai-hint="airsoft battle"
                                />
                           )}
                           <div className="absolute inset-0 bg-gradient-to-r from-background via-background/70 to-transparent" />
                        </div>
                        <div className="relative z-10 flex flex-col items-start gap-4">
                            <div className="w-full md:w-1/2">
                                <Badge variant="destructive" className="mb-2">FEATURED MISSION</Badge>
                                <h2 className="font-headline text-4xl md:text-5xl text-primary">{featuredMission.name}</h2>
                                <p className="text-muted-foreground mt-2 text-sm">{featuredMission.details.substring(0, 150)}...</p>
                                <div className="mt-4 flex flex-wrap gap-4 text-sm">
                                    <div className="flex items-center gap-2"><Calendar className="h-4 w-4 text-primary" /> {new Date(featuredMission.date).toLocaleDateString('en-ZA', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
                                    <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" /> {featuredMission.location}</div>
                                    <div className="flex items-center gap-2"><Users className="h-4 w-4 text-primary" /> {featuredMission.registeredPlayers.length} Registered</div>
                                </div>
                                <Button asChild size="lg" className="mt-6">
                                    <Link href={`/missions/${featuredMission.id}`}>
                                        View Details & Register
                                        <ArrowRight />
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    </div>
                )}


                <main>
                   {otherMissions.length > 0 && (
                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {otherMissions.map(mission => (
                            <Card key={mission.id} className="flex flex-col bg-card/80 backdrop-blur-sm hover:border-primary transition-all overflow-hidden group">
                                {mission.imageUrl && (
                                    <div className="relative h-40 w-full overflow-hidden">
                                        <Image
                                            src={mission.imageUrl}
                                            alt={mission.name}
                                            fill
                                            className="object-cover rounded-t-lg group-hover:scale-105 transition-transform duration-300"
                                            data-ai-hint="airsoft battle"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                                        <Badge variant="secondary" className="absolute top-2 right-2">{mission.missionType}</Badge>
                                    </div>
                                )}
                                <CardHeader className="pt-4">
                                    <CardTitle className="font-headline text-xl">{mission.name}</CardTitle>
                                    <CardDescription>{mission.theme}</CardDescription>
                                </CardHeader>
                                <CardContent className="flex-grow space-y-3 text-sm">
                                    <div className="flex items-center gap-2 text-muted-foreground">
                                        <Calendar className="h-4 w-4" />
                                        <span>{new Date(mission.date).toLocaleDateString('en-ZA', { day: 'numeric', month: 'long' })}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-muted-foreground">
                                        <MapPin className="h-4 w-4" />
                                        <span>{mission.location}</span>
                                    </div>
                                </CardContent>
                                <CardFooter>
                                    <Button asChild className="w-full">
                                        <Link href={`/missions/${mission.id}`}>
                                            View Details
                                            <ArrowRight />
                                        </Link>
                                    </Button>
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                   )}
                   {upcomingMissions.length === 0 && (
                        <p className="col-span-full text-center text-muted-foreground py-16">No upcoming missions scheduled. Check back soon.</p>
                   )}
                </main>
            </div>
        </div>
    );
}
