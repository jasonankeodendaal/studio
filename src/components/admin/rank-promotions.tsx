
"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { tiers, ranks } from "@/lib/mock-data";
import { RankIcon } from "@/components/rank-icon";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";
import { Award } from "lucide-react";
import { RankDetailsDialog } from "./rank-details-dialog";
import type { Rank } from "@/lib/types";


export function RankPromotions() {
    const [selectedTierIndex, setSelectedTierIndex] = React.useState(0);
    const [selectedRank, setSelectedRank] = React.useState<Rank | null>(null);
    const [isDialogOpen, setIsDialogOpen] = React.useState(false);
    
    const selectedTier = tiers[selectedTierIndex];

    const handleRankClick = (rank: Rank) => {
        setSelectedRank(rank);
        setIsDialogOpen(true);
    };

    return (
        <>
            <Card className="bg-black/50 backdrop-blur-sm border-white/20 overflow-hidden">
                <CardHeader className="text-center">
                    <CardTitle className="font-headline text-destructive text-4xl tracking-widest">RANK SYSTEM</CardTitle>
                    <CardDescription>
                       An overview of the player progression and XP system. Players are automatically promoted to the next rank and tier as they accumulate XP from missions.
                    </CardDescription>
                </CardHeader>
                <CardContent className="p-6 md:p-8">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {/* Left Column: Tier Selection */}
                        <div className="md:col-span-1">
                            <h3 className="font-headline text-2xl text-primary mb-4">THE TIERS</h3>
                            <p className="text-muted-foreground text-sm mb-4">
                               Tiers group players of similar skill. Players are automatically promoted to the next rank and tier as they accumulate XP from missions.
                            </p>
                            <div className="flex flex-col gap-2">
                               {tiers.map((tier, index) => (
                                   <Button
                                       key={tier.name}
                                       variant={selectedTierIndex === index ? "default" : "secondary"}
                                       className="justify-start gap-3"
                                       onClick={() => setSelectedTierIndex(index)}
                                    >
                                        <RankIcon rankName={tier.representativeRank.name} className="h-8 w-8" />
                                        <span>{tier.name}</span>
                                   </Button>
                               ))}
                            </div>
                        </div>

                        {/* Right Column: Ranks in Selected Tier */}
                        <div className="md:col-span-2">
                             <h3 className="font-headline text-2xl text-primary mb-4">{selectedTier.name} Ranks</h3>
                             <p className="text-muted-foreground text-sm mb-4">
                               Each tier is broken down into several ranks. Your rank shows your current standing and progress toward the next tier.
                            </p>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                 {selectedTier.ranks.map(rank => (
                                    <div 
                                        key={rank.name} 
                                        onClick={() => handleRankClick(rank)}
                                        className="group flex flex-col items-center p-2 text-center rounded-lg cursor-pointer transition-all duration-300 hover:[&>div:first-child]:drop-shadow-[0_0_15px_hsl(var(--primary)/0.7)]"
                                    >
                                        <RankIcon rankName={rank.name} className="w-32 h-32 mb-2 transition-transform duration-300 group-hover:scale-110" />
                                        <h5 className="font-semibold text-sm flex-grow">{rank.name}</h5>
                                        <div className="flex items-center gap-1 text-xs font-mono text-muted-foreground mt-1">
                                            <Award className="h-3 w-3" />
                                            <span>{rank.xp.toLocaleString()} XP</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
            {selectedRank && (
                <RankDetailsDialog
                    isOpen={isDialogOpen}
                    onOpenChange={setIsDialogOpen}
                    rank={selectedRank}
                />
            )}
        </>
    );
}
