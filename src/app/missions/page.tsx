
"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import type { Mission } from "@/lib/types";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, ArrowRight, Home, Loader2 } from "lucide-react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase/config";

export default function MissionsPage() {
    const [missions, setMissions] = React.useState<Mission[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);

    React.useEffect(() => {
        const q = query(collection(db, "missions"), where("status", "==", "Upcoming"));
        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const upcomingMissions = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Mission));
            setMissions(upcomingMissions);
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, []);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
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
             <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />

            <div className="relative z-10">
                <header className="text-center mb-12">
                    <Link href="/dashboard">
                        <Button variant="outline" className="mb-4">
                            <Home className="mr-2 h-4 w-4" /> Go to Dashboard
                        </Button>
                    </Link>
                    <h1 className="font-headline text-5xl md:text-7xl font-bold tracking-wider text-primary">UPCOMING MISSIONS</h1>
                    <p className="text-muted-foreground mt-2 text-lg">Briefing room for all scheduled operations. Gear up and get ready.</p>
                </header>

                <main className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {missions.length > 0 ? (
                        missions.map(mission => (
                            <Card key={mission.id} className="flex flex-col bg-card/80 backdrop-blur-sm hover:border-primary transition-all">
                                {mission.imageUrl && (
                                    <div className="relative h-48 w-full">
                                        <Image
                                            src={mission.imageUrl}
                                            alt={mission.name}
                                            fill
                                            className="object-cover rounded-t-lg"
                                            data-ai-hint="airsoft battle"
                                        />
                                    </div>
                                )}
                                <CardHeader>
                                    <div className="flex justify-between items-start">
                                        <CardTitle className="font-headline text-2xl">{mission.name}</CardTitle>
                                        <Badge variant="secondary">{mission.missionType}</Badge>
                                    </div>
                                    <CardDescription>{mission.theme}</CardDescription>
                                </CardHeader>
                                <CardContent className="flex-grow space-y-4">
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <Calendar className="h-4 w-4" />
                                        <span>{new Date(mission.date).toLocaleDateString('en-ZA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <MapPin className="h-4 w-4" />
                                        <span>{mission.location}</span>
                                    </div>
                                </CardContent>
                                <CardFooter>
                                    <Button asChild className="w-full">
                                        <Link href={`/missions/${mission.id}`}>
                                            View Details & Register
                                            <ArrowRight />
                                        </Link>
                                    </Button>
                                </CardFooter>
                            </Card>
                        ))
                    ) : (
                        <p className="col-span-full text-center text-muted-foreground">No upcoming missions scheduled. Check back soon.</p>
                    )}
                </main>
            </div>
        </div>
    )
}
