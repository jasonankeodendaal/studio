

"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BarChart, Check, ChevronRight, ChevronsRight, Star } from "lucide-react";
import type { Player } from "@/lib/types";
import { RankIcon } from "../rank-icon";
import { ranks } from "@/lib/mock-data";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";


type RankPromotionsProps = {
  players: Player[];
  onPromotePlayer: (playerId: string, newRank: string) => void;
};

export function RankPromotions({ players, onPromotePlayer }: RankPromotionsProps) {
  
  // We'll show a subset of ranks for the visual gallery
  const rankGallery = ranks.filter(r => 
    ['Recruit', 'Private First Class', 'Corporal', 'Sergeant', 'Warrant Officer', 'Commander', 'Spec Ops', 'Legend', 'Titan Prestige']
    .includes(r.name)
  );

  const tiers: { [key: string]: typeof ranks } = {
    "TIER 1: RECRUITS (0 - 1,500 XP)": ranks.slice(0, 7),
    "TIER 2: FIGHTERS (2,000 - 7,500 XP)": ranks.slice(7, 15),
    "TIER 3: LEADERS (8,000 - 20,000 XP)": ranks.slice(15, 24),
    "TIER 4: LEGENDS (25,000 - 100,000 XP)": ranks.slice(24, 35),
    "TIER 5: MYTHIC PRESTIGE (110,000+ XP)": ranks.slice(35),
  };

  return (
    <Card className="bg-black/50 backdrop-blur-sm border-white/20">
        <CardHeader>
            <CardTitle className="font-headline text-destructive text-3xl">RANK UP!</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
                <p className="text-muted-foreground">
                    Play in official missions to gain XP and rank up your profile. Your XP is determined by your performance and completing objectives.
                </p>
                 <p className="text-muted-foreground">
                    Each rank requires a specific amount of total XP. As players accumulate XP, they are automatically promoted to the next rank. New mission types and themes can introduce unique ways to earn bonus XP.
                </p>
                <div className="flex items-center gap-4 rounded-lg bg-muted/50 p-4">
                    <RankIcon rankName="Sergeant" className="h-16 w-16" />
                    <div className="flex-1">
                        <div className="h-4 w-full rounded-full bg-secondary mb-2">
                            <div className="h-4 w-3/4 rounded-full bg-primary"></div>
                        </div>
                        <div className="flex justify-between text-xs font-mono">
                            <span className="text-primary-foreground/80">2150 Current XP</span>
                             <span className="text-primary/80">+400 Mission Completion</span>
                        </div>
                    </div>
                </div>
            </div>
            <div className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                    {rankGallery.map(rank => (
                        <div key={rank.name} className="flex flex-col items-center justify-center gap-2 rounded-md bg-muted/50 p-4">
                            <RankIcon rankName={rank.name} className="h-10 w-10"/>
                            <span className="text-xs text-center">{rank.name}</span>
                        </div>
                    ))}
                </div>
                 <CardDescription>
                    This is a preview of the rank structure. See the full list below for details.
                </CardDescription>
            </div>
        </CardContent>
        <CardContent>
            <h3 className="font-headline text-xl text-destructive mb-4">Full Rank Structure</h3>
            <ScrollArea className="h-96">
                 <Accordion type="multiple" defaultValue={["TIER 1: RECRUITS (0 - 1,500 XP)"]} className="w-full">
                    {Object.entries(tiers).map(([tierName, tierRanks]) => (
                        <AccordionItem value={tierName} key={tierName}>
                            <AccordionTrigger className="text-lg font-headline hover:no-underline">{tierName}</AccordionTrigger>
                            <AccordionContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Rank</TableHead>
                                            <TableHead className="text-right">XP Needed</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {tierRanks.map(rank => (
                                            <TableRow key={rank.name}>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <RankIcon rankName={rank.name} className="h-8 w-8"/>
                                                        <span className="text-sm">{rank.name}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-right font-mono text-sm">{rank.xp.toLocaleString()}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            </ScrollArea>
        </CardContent>
    </Card>
  );
}
