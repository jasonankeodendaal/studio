
"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { Rank } from "@/lib/types";
import { ranks } from "@/lib/mock-data";
import { RankIcon } from "@/components/rank-icon";
import { cn } from "@/lib/utils";

const tierData = [
    { name: "Recruits", rankIndexStart: 0, rankIndexEnd: 6, representativeRank: "Corporal" },
    { name: "Fighters", rankIndexStart: 7, rankIndexEnd: 13, representativeRank: "Drill Commander" },
    { name: "Leaders", rankIndexStart: 14, rankIndexEnd: 21, representativeRank: "War Chief" },
    { name: "Legends", rankIndexStart: 22, rankIndexEnd: 31, representativeRank: "Apex" },
    { name: "Mythic", rankIndexStart: 32, rankIndexEnd: 39, representativeRank: "The Warden" }
];

const RankTierCard = ({ rank, isSelected, onSelect }: { rank: Rank, isSelected: boolean, onSelect: () => void }) => (
    <button 
        onClick={onSelect}
        className={cn(
            "flex flex-col items-center justify-center p-4 text-center border rounded-lg bg-muted/30 transition-all duration-300 transform hover:scale-105 hover:border-primary",
            isSelected ? "border-primary scale-105 bg-primary/20" : "border-transparent"
        )}
    >
        <RankIcon rankName={rank.name} className="w-20 h-20 mb-3" />
        <h4 className="font-headline text-lg uppercase tracking-wider text-foreground">{rank.name}</h4>
    </button>
);


export function RankPromotions() {
    const [selectedTierIndex, setSelectedTierIndex] = React.useState(0);
    const selectedTier = tierData[selectedTierIndex];
    const displayedRanks = ranks.slice(selectedTier.rankIndexStart, selectedTier.rankIndexEnd + 1);

    return (
        <Card className="bg-black/50 backdrop-blur-sm border-white/20 overflow-hidden">
            <CardHeader className="text-center">
                <CardTitle className="font-headline text-destructive text-4xl tracking-widest">RANK SYSTEM</CardTitle>
                <CardDescription>
                    An overview of the player progression and XP system.
                </CardDescription>
            </CardHeader>
            <CardContent className="p-6 md:p-10">
                
                {/* TIERS SECTION */}
                <div className="flex flex-col md:flex-row items-center gap-8 mb-12">
                    <div className="md:w-1/4 text-center md:text-left">
                        <h3 className="font-headline text-3xl text-primary">THE TIERS</h3>
                        <p className="text-muted-foreground mt-2">
                           Tiers are groups of players of similar skill level. Players are automatically promoted to the next rank and tier as they accumulate XP from missions.
                        </p>
                    </div>
                    <div className="md:w-3/4 grid grid-cols-2 md:grid-cols-5 gap-4">
                       {tierData.map((tier, index) => {
                           const representativeRank = ranks.find(r => r.name === tier.representativeRank);
                           if (!representativeRank) return null;
                           return (
                                <RankTierCard 
                                    key={tier.name}
                                    rank={representativeRank}
                                    isSelected={selectedTierIndex === index}
                                    onSelect={() => setSelectedTierIndex(index)}
                                />
                           )
                       })}
                    </div>
                </div>

                {/* DIVIDER */}
                <div className="relative my-12 h-px bg-primary/20">
                    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-primary rounded-full border-4 border-background" />
                </div>

                {/* RANKS SECTION */}
                <div className="flex flex-col md:flex-row items-center gap-8">
                     <div className="md:w-1/4 text-center md:text-left">
                        <h3 className="font-headline text-3xl text-primary">{selectedTier.name} Ranks</h3>
                        <p className="text-muted-foreground mt-2">
                           Each tier is broken down into several ranks. Your rank shows your current standing and progress toward the next tier.
                        </p>
                    </div>
                    <div className="md:w-3/4">
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                             {displayedRanks.map(rank => (
                                <div key={rank.name} className="flex flex-col items-center justify-center p-3 text-center border rounded-lg bg-muted/20">
                                    <RankIcon rankName={rank.name} className="w-16 h-16 mb-2" />
                                    <h5 className="font-semibold text-sm">{rank.name}</h5>
                                    <p className="text-xs font-mono text-muted-foreground">{rank.xp.toLocaleString()} XP</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

            </CardContent>
        </Card>
    );
}
