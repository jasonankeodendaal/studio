
"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Player, Rank } from "@/lib/types";
import { RankIcon } from "../rank-icon";
import { ranks } from "@/lib/mock-data";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@/components/ui/carousel";
import { Separator } from "../ui/separator";
import { Award, BarChart, Gem, Trophy, UserCheck } from "lucide-react";
import { cn } from "@/lib/utils";

type RankPromotionsProps = {
  players: Player[];
  onPromotePlayer: (playerId: string, newRank: string) => void;
};


export function RankPromotions({ players, onPromotePlayer }: RankPromotionsProps) {
    const [api, setApi] = React.useState<CarouselApi>()
    const [current, setCurrent] = React.useState(0)
    const [count, setCount] = React.useState(0)
    
    const allRanks = React.useMemo(() => Object.values(ranks).flat(), []);

    const topPlayer = React.useMemo(() => {
        if (!players || players.length === 0) return null;
        return players.reduce((prev, current) => (prev.xp > current.xp) ? prev : current);
    }, [players]);

    const missionsAttended = topPlayer 
        ? players.find(p => p.id === topPlayer.id)?.missionsCompleted?.length || 0
        : 0;

    React.useEffect(() => {
        if (!api) return;

        setCount(api.scrollSnapList().length);
        setCurrent(api.selectedScrollSnap() + 1);

        api.on("select", () => {
            setCurrent(api.selectedScrollSnap() + 1);
        });
    }, [api]);


  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Stats Column */}
        <div className="lg:col-span-1">
             <Card className="bg-black/50 backdrop-blur-sm border-white/20 h-full">
                <CardHeader>
                    <CardTitle className="font-headline text-destructive text-2xl">Player Stats</CardTitle>
                    <CardDescription>Stats for Top Operator: {topPlayer?.codename || 'N/A'}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                     <div className="flex justify-between items-center text-lg">
                        <span className="text-muted-foreground">TOTAL XP</span>
                        <span className="font-mono font-bold text-primary">{(topPlayer?.xp ?? 0).toLocaleString()}</span>
                     </div>
                     <Separator />
                     <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">MISSIONS ATTENDED</span>
                        <span className="font-mono">{missionsAttended}</span>
                     </div>
                     <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">CURRENT RANK</span>
                        <span className="font-medium">{topPlayer?.rank || 'N/A'}</span>
                     </div>
                </CardContent>
                <CardFooter className="flex-col items-start gap-4">
                    <div className="w-full">
                        <h4 className="font-semibold mb-2 text-sm">Season Reward</h4>
                        <div className="flex items-center gap-4 bg-muted/50 p-3 rounded-lg">
                             <div className="bg-primary/20 p-2 rounded-md">
                                <Gem className="h-8 w-8 text-primary" />
                             </div>
                             <div>
                                <p className="font-bold">XP Boost Cache</p>
                                <p className="text-xs text-muted-foreground">Contains mission-critical bonuses.</p>
                             </div>
                             <span className="ml-auto font-mono text-lg">x3</span>
                        </div>
                    </div>
                </CardFooter>
            </Card>
        </div>

        {/* Right Rank Carousel */}
        <div className="lg:col-span-2">
             <Card className="bg-transparent border-none shadow-none">
                <CardContent className="p-0">
                    <Carousel setApi={setApi} className="w-full">
                        <CarouselContent>
                            {allRanks.map((rank, index) => (
                                <CarouselItem key={index}>
                                    <div className="flex flex-col items-center justify-center p-6 text-center">
                                        <RankIcon rankName={rank.name} className="w-48 h-48 md:w-64 md:h-64 mb-4 transition-transform duration-300 hover:scale-105" />
                                        <h2 className="text-3xl font-headline tracking-widest text-white">{rank.name}</h2>
                                        <p className="font-mono text-lg text-primary">{rank.xp.toLocaleString()} XP</p>
                                    </div>
                                </CarouselItem>
                            ))}
                        </CarouselContent>
                        <CarouselPrevious className="left-0 md:-left-12" />
                        <CarouselNext className="right-0 md:-right-12" />
                    </Carousel>
                     <div className="py-2 text-center text-sm text-muted-foreground">
                        Rank {current} of {count}
                    </div>
                </CardContent>
            </Card>
        </div>
    </div>
  );
}
