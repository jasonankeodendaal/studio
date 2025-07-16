
"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@/components/ui/carousel";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import type { Player, Rank } from "@/lib/types";
import { ranks } from "@/lib/mock-data";
import { Award, BarChart, Trophy, User } from "lucide-react";
import { RankIcon } from "@/components/rank-icon";
import { Badge } from "../ui/badge";

const StatItem = ({ icon: Icon, label, value }: { icon: React.ElementType, label: string, value: string | number }) => (
    <div className="flex items-center gap-3">
        <Icon className="h-5 w-5 text-muted-foreground" />
        <div>
            <p className="text-sm font-semibold">{label}</p>
            <p className="text-sm text-muted-foreground">{value}</p>
        </div>
    </div>
);


export function RankPromotions({ players }: { players: Player[] }) {
    const [api, setApi] = React.useState<CarouselApi>();
    const [current, setCurrent] = React.useState(0);
    const [count, setCount] = React.useState(0);
    const [currentRank, setCurrentRank] = React.useState<Rank | null>(ranks[0]);

    const topPlayer = players.length > 0 
        ? players.reduce((prev, current) => (prev.xp > current.xp) ? prev : current) 
        : null;

    React.useEffect(() => {
        if (!api) {
            return;
        }

        setCount(api.scrollSnapList().length);
        setCurrent(api.selectedScrollSnap());
        setCurrentRank(ranks[api.selectedScrollSnap()]);

        api.on("select", () => {
            const selectedIndex = api.selectedScrollSnap();
            setCurrent(selectedIndex);
            setCurrentRank(ranks[selectedIndex]);
        });
    }, [api]);
    
    const xpForNextRank = currentRank && ranks[current + 1] ? ranks[current + 1].xp - currentRank.xp : 0;
    const xpGainedInCurrentRank = topPlayer ? topPlayer.xp - (currentRank?.xp || 0) : 0;
    const progressPercentage = xpForNextRank > 0 ? Math.min((xpGainedInCurrentRank / xpForNextRank) * 100, 100) : 0;

    return (
        <Card className="bg-black/50 backdrop-blur-sm border-white/20">
            <CardHeader>
                <CardTitle className="font-headline text-destructive">Rank & Promotion Center</CardTitle>
                <CardDescription>Browse all available ranks and view top player progression.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Left Column: Stats */}
                <div className="md:col-span-1">
                    <Card className="bg-muted/20">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-primary font-headline">
                                <Trophy />
                                Top Operator
                            </CardTitle>
                             <CardDescription>Stats for the highest ranked player.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center gap-4">
                                <RankIcon rankName={topPlayer?.rank || 'Civilian'} className="h-16 w-16"/>
                                <div>
                                    <p className="font-bold text-lg">{topPlayer?.codename ?? 'N/A'}</p>
                                    <p className="text-muted-foreground">{topPlayer?.rank ?? 'N/A'}</p>
                                </div>
                            </div>
                            <Separator />
                            <div className="space-y-2 text-sm">
                                 <div className="flex justify-between items-center text-lg">
                                    <span className="text-muted-foreground">TOTAL XP</span>
                                    <span className="font-mono font-bold text-primary">{(topPlayer?.xp ?? 0).toLocaleString()}</span>
                                 </div>
                                 <Separator />
                                 <div className="flex justify-between items-center">
                                    <span className="text-muted-foreground">Missions</span>
                                    <span>{topPlayer?.missionsCompleted?.length ?? 0}</span>
                                 </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
                 {/* Right Column: Ranks */}
                <div className="md:col-span-2">
                     <Carousel setApi={setApi} className="w-full">
                        <CarouselContent>
                            {ranks.map((rank, index) => (
                                <CarouselItem key={index}>
                                    <div className="p-1">
                                         <Card className="bg-muted/20 text-center flex flex-col items-center justify-center p-6 aspect-video">
                                            <RankIcon rankName={rank.name} className="w-24 h-24 mb-4"/>
                                            <h3 className="font-headline text-2xl">{rank.name}</h3>
                                            <p className="text-muted-foreground font-mono">{rank.xp.toLocaleString()} XP Required</p>
                                        </Card>
                                    </div>
                                </CarouselItem>
                            ))}
                        </CarouselContent>
                        <CarouselPrevious className="hidden sm:flex" />
                        <CarouselNext className="hidden sm:flex" />
                    </Carousel>
                    <div className="py-2 text-center text-sm text-muted-foreground">
                        Viewing Rank {current + 1} of {count}
                    </div>

                    <Separator className="my-4" />

                    <div>
                        <h4 className="font-bold text-lg mb-2">Progress towards {currentRank?.name}</h4>
                        {xpForNextRank > 0 ? (
                             <div>
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="text-muted-foreground">{topPlayer?.codename ?? 'Player'}'s Progress</span>
                                    <span>{xpGainedInCurrentRank < 0 ? 0 : xpGainedInCurrentRank.toLocaleString()} / {xpForNextRank.toLocaleString()} XP</span>
                                </div>
                                <Progress value={progressPercentage} />
                            </div>
                        ) : (
                            <p className="text-sm text-muted-foreground">This is the highest rank available.</p>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
