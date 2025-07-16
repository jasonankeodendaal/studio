
"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import type { Player, Rank } from "@/lib/types";
import { ranks } from "@/lib/mock-data";
import { Trophy } from "lucide-react";
import { RankIcon } from "@/components/rank-icon";

const RankTierCard = ({ rank }: { rank: Rank }) => (
    <div className="flex flex-col items-center justify-center p-4 text-center border rounded-lg bg-muted/30">
        <RankIcon rankName={rank.name} className="w-20 h-20 mb-3" />
        <h4 className="font-headline text-lg">{rank.name}</h4>
        <p className="text-sm font-mono text-muted-foreground">{rank.xp.toLocaleString()} XP</p>
    </div>
);


export function RankPromotions({ players }: { players: Player[] }) {
    
    const topPlayer = players.length > 0
        ? players.reduce((prev, current) => (prev.xp > current.xp) ? prev : current)
        : null;

    const rankTiers = [
        { name: "Tier 1: Recruits", ranks: ranks.slice(0, 7) },
        { name: "Tier 2: Fighters", ranks: ranks.slice(7, 14) },
        { name: "Tier 3: Leaders", ranks: ranks.slice(14, 22) },
        { name: "Tier 4: Legends", ranks: ranks.slice(22, 32) },
        { name: "Tier 5: Mythic", ranks: ranks.slice(32) }
    ];
    
    const currentRank = topPlayer ? ranks.find(r => r.name === topPlayer.rank) : null;
    const nextRankIndex = topPlayer && currentRank ? ranks.findIndex(r => r.name === topPlayer.rank) + 1 : 1;
    const nextRank = nextRankIndex < ranks.length ? ranks[nextRankIndex] : null;

    const xpForNextRank = nextRank && currentRank ? nextRank.xp - currentRank.xp : 0;
    const xpGainedInCurrentRank = topPlayer && currentRank ? topPlayer.xp - currentRank.xp : 0;
    const progressPercentage = topPlayer && xpForNextRank > 0 ? Math.min((xpGainedInCurrentRank / xpForNextRank) * 100, 100) : (topPlayer ? 100 : 0);


    return (
        <Card className="bg-black/50 backdrop-blur-sm border-white/20">
            <CardHeader>
                <CardTitle className="font-headline text-destructive">Rank & Promotion Center</CardTitle>
                <CardDescription>
                    This is the complete list of all available ranks and the XP required to achieve them. Promotions are awarded automatically as players earn XP.
                    The panel below shows the top player's current progression.
                </CardDescription>
            </CardHeader>
            <CardContent>
                 <Card className="bg-muted/20 mb-8">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-primary font-headline">
                            <Trophy />
                            Top Operator Progression
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center gap-4">
                            <RankIcon rankName={topPlayer?.rank || 'Civilian'} className="h-16 w-16" />
                            <div>
                                <p className="font-bold text-lg">{topPlayer?.codename ?? 'N/A'}</p>
                                <p className="text-muted-foreground">{topPlayer?.rank ?? 'N/A'}</p>
                            </div>
                            <div className="ml-auto text-right">
                                <p className="text-muted-foreground text-sm">TOTAL XP</p>
                                <p className="font-mono font-bold text-primary text-2xl">{(topPlayer?.xp ?? 0).toLocaleString()}</p>
                            </div>
                        </div>
                        <Separator />
                         <div>
                            <div className="flex justify-between text-sm mb-1">
                                <span className="text-muted-foreground">Progress to <span className="font-bold text-primary">{nextRank?.name || 'Max Rank'}</span></span>
                                <span>{(xpGainedInCurrentRank < 0 ? 0 : xpGainedInCurrentRank).toLocaleString()} / {xpForNextRank.toLocaleString()} XP</span>
                            </div>
                            <Progress value={progressPercentage} />
                        </div>
                    </CardContent>
                </Card>

                 <Tabs defaultValue={rankTiers[0].name} className="w-full">
                    <TabsList className="grid w-full grid-cols-5">
                       {rankTiers.map(tier => (
                           <TabsTrigger key={tier.name} value={tier.name}>{tier.name}</TabsTrigger>
                       ))}
                    </TabsList>
                    {rankTiers.map(tier => (
                         <TabsContent key={tier.name} value={tier.name} className="mt-4">
                            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                {tier.ranks.map(rank => (
                                    <RankTierCard key={rank.name} rank={rank} />
                                ))}
                            </div>
                        </TabsContent>
                    ))}
                </Tabs>
            </CardContent>
        </Card>
    );
}
