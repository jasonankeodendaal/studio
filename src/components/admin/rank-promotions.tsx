
"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Rank, tiers } from "@/lib/mock-data";
import { RankIcon } from "@/components/rank-icon";
import { cn } from "@/lib/utils";

const RankTierCard = ({ rank, isSelected, onSelect }: { rank: Rank, isSelected: boolean, onSelect: () => void }) => (
    <button 
        onClick={onSelect}
        className={cn(
            "flex flex-col items-center justify-center p-4 text-center rounded-lg bg-muted/30 transition-all duration-300 transform hover:scale-105 hover:bg-primary/10 relative group",
            isSelected ? "bg-primary/20" : ""
        )}
    >
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent rounded-lg z-0" />
        <div className="relative z-10 flex flex-col items-center">
            <RankIcon rankName={rank.name} className="w-20 h-20 mb-3" />
            <h4 className="font-headline text-lg uppercase tracking-wider text-foreground">{rank.tier}</h4>
        </div>
    </button>
);


export function RankPromotions() {
    const [selectedTierIndex, setSelectedTierIndex] = React.useState(0);
    const selectedTier = tiers[selectedTierIndex];

    return (
        <Card className="bg-black/50 backdrop-blur-sm border-white/20 overflow-hidden">
            <CardHeader className="text-center">
                <CardTitle className="font-headline text-destructive text-4xl tracking-widest">RANK SYSTEM</CardTitle>
                <CardDescription>
                    This page provides a complete overview of the player progression system. Each rank corresponds to a specific XP milestone. As players participate in missions and earn XP, they are automatically promoted to the next rank once they meet the XP requirement.
                </CardDescription>
            </CardHeader>
            <CardContent className="p-6 md:p-10">
                
                {/* TIERS SECTION */}
                <div className="flex flex-col-reverse md:flex-row items-center gap-8 mb-12">
                    <div className="md:w-1/3 text-center md:text-left">
                        <h3 className="font-headline text-3xl text-primary">THE TIERS</h3>
                        <p className="text-muted-foreground mt-2">
                           Tiers group players of similar skill. Players are automatically promoted to the next rank and tier as they accumulate XP from missions.
                        </p>
                    </div>
                    <div className="md:w-2/3 grid grid-cols-2 md:grid-cols-5 gap-4">
                       {tiers.map((tier, index) => (
                           <RankTierCard 
                                key={tier.name}
                                rank={tier.representativeRank}
                                isSelected={selectedTierIndex === index}
                                onSelect={() => setSelectedTierIndex(index)}
                            />
                       ))}
                    </div>
                </div>

                {/* DIVIDER */}
                <div className="relative my-12 h-px bg-primary/20">
                    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-primary rounded-full border-4 border-background" />
                </div>

                {/* RANKS SECTION */}
                <div className="flex flex-col md:flex-row items-center gap-8">
                     <div className="md:w-2/3">
                        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
                             {selectedTier.ranks.map(rank => (
                                <div key={rank.name} className="flex flex-col items-center justify-center p-3 text-center border rounded-lg bg-muted/20">
                                    <RankIcon rankName={rank.name} className="w-16 h-16 mb-2" />
                                    <h5 className="font-semibold text-sm">{rank.name}</h5>
                                    <p className="text-xs font-mono text-muted-foreground">{rank.xp.toLocaleString()} XP</p>
                                </div>
                            ))}
                        </div>
                    </div>
                     <div className="md:w-1/3 text-center md:text-right">
                        <h3 className="font-headline text-3xl text-primary">{selectedTier.name} Ranks</h3>
                        <p className="text-muted-foreground mt-2">
                           Each tier is broken down into several ranks. Your rank shows your current standing and progress toward the next tier.
                        </p>
                    </div>
                </div>

            </CardContent>
        </Card>
    );
}
