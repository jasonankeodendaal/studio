
"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Player, Rank } from "@/lib/types";
import { RankIcon } from "../rank-icon";
import { ranks } from "@/lib/mock-data";
import { Award, BarChart, Trophy } from "lucide-react";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@/components/ui/carousel";
import { Separator } from "@/components/ui/separator";

export function RankPromotions({ players }: { players: Player[] }) {
  const [api, setApi] = React.useState<CarouselApi>();
  const [current, setCurrent] = React.useState(0);
  const [count, setCount] = React.useState(0);
  const [selectedRank, setSelectedRank] = React.useState<Rank>(ranks[0]);

  const topPlayer = players.length > 0 
        ? players.reduce((prev, current) => (prev.xp > current.xp) ? prev : current) 
        : null;

  React.useEffect(() => {
    if (!api) {
      return;
    }

    setCount(api.scrollSnapList().length);
    setCurrent(api.selectedScrollSnap() + 1);
    setSelectedRank(ranks[api.selectedScrollSnap()]);

    api.on("select", () => {
      const selectedIndex = api.selectedScrollSnap();
      setCurrent(selectedIndex + 1);
      setSelectedRank(ranks[selectedIndex]);
    });
  }, [api]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
      {/* Left Column: Stats */}
      <div className="lg:col-span-1">
        <Card className="bg-black/50 backdrop-blur-sm border-white/20 sticky top-8">
            <CardHeader>
                <CardTitle className="font-headline text-destructive flex items-center gap-2">
                    <BarChart />
                    Player Stats
                </CardTitle>
                <CardDescription>Metrics for top operator.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                 <div className="flex items-center gap-4">
                    <Trophy className="h-10 w-10 text-primary" />
                    <div>
                        <p className="text-sm text-muted-foreground">TOP OPERATOR</p>
                        <p className="text-lg font-bold">{topPlayer?.codename || 'N/A'}</p>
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
                        <span className="text-muted-foreground">Current Rank</span>
                        <span className="font-semibold">{topPlayer?.rank || 'N/A'}</span>
                     </div>
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Missions Attended</span>
                        <span className="font-semibold">{topPlayer?.missionsCompleted.length || 0}</span>
                     </div>
                 </div>
            </CardContent>
        </Card>
      </div>

      {/* Right Column: Carousel */}
      <div className="lg:col-span-2">
         <Card className="bg-black/50 backdrop-blur-sm border-white/20">
            <CardHeader>
                <CardTitle className="font-headline text-destructive">Rank Progression</CardTitle>
                <CardDescription>Browse through the ranks to see the requirements for promotion.</CardDescription>
            </CardHeader>
            <CardContent>
                <Carousel setApi={setApi} className="w-full">
                    <CarouselContent>
                    {ranks.map((rank, index) => (
                        <CarouselItem key={index} className="flex flex-col items-center justify-center text-center">
                            <RankIcon rankName={rank.name} className="h-48 w-48" />
                            <h3 className="font-headline text-2xl mt-4">{rank.name}</h3>
                            <p className="text-muted-foreground flex items-center gap-2">
                                <Award />
                                {rank.xp.toLocaleString()} XP Required
                            </p>
                        </CarouselItem>
                    ))}
                    </CarouselContent>
                    <CarouselPrevious className="hidden lg:flex" />
                    <CarouselNext className="hidden lg:flex" />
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
