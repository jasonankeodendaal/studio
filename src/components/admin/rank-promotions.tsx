

"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";


type RankPromotionsProps = {
  players: Player[];
  onPromotePlayer: (playerId: string, newRank: string) => void;
};

const tierDescriptions: { [key: string]: string } = {
    "TIER 1: RECRUITS (0 - 1,500 XP)": "The beginning of your journey. These are the foundational ranks earned by showing up, learning the ropes, and proving your commitment to the field.",
    "TIER 2: FIGHTERS (2,000 - 7,500 XP)": "You are now a reliable operator. Ranks in this tier signify a skilled combatant who can hold their own and contribute significantly to squad objectives.",
    "TIER 3: LEADERS (8,000 - 20,000 XP)": "Leadership potential is recognized. These ranks are for operators who demonstrate tactical awareness, guide their teammates, and can turn the tide of a battle.",
    "TIER 4: LEGENDS (25,000 - 100,000 XP)": "Your name is known and respected. Legends are masters of the craft, demonstrating exceptional skill, strategy, and dedication over countless missions.",
    "TIER 5: MYTHIC PRESTIGE (110,000+ XP)": "You have ascended beyond legend. These prestigious ranks are for the titans of the sport, operators whose accomplishments are spoken of with awe."
};

const tiers: { [key: string]: typeof ranks } = {
    "TIER 1: RECRUITS (0 - 1,500 XP)": ranks.filter(r => r.xp >= 0 && r.xp <= 1500),
    "TIER 2: FIGHTERS (2,000 - 7,500 XP)": ranks.filter(r => r.xp >= 2000 && r.xp <= 7500),
    "TIER 3: LEADERS (8,000 - 20,000 XP)": ranks.filter(r => r.xp >= 8000 && r.xp <= 20000),
    "TIER 4: LEGENDS (25,000 - 100,000 XP)": ranks.filter(r => r.xp >= 25000 && r.xp <= 100000),
    "TIER 5: MYTHIC PRESTIGE (110,000+ XP)": ranks.filter(r => r.xp >= 110000),
};

const getTierForRank = (rank: Rank): string => {
    const tierEntry = Object.entries(tiers).find(([, tierRanks]) => tierRanks.some(r => r.name === rank.name));
    return tierEntry ? tierEntry[0] : "Uncategorized";
};


export function RankPromotions({ players, onPromotePlayer }: RankPromotionsProps) {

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
                 <CardDescription>
                    This is a preview of the rank structure. Click any badge for details. See the full list below.
                </CardDescription>
                <Tabs defaultValue={Object.keys(tiers)[0]} className="w-full">
                    <TabsList className="grid w-full grid-cols-3 md:grid-cols-5 text-xs h-auto flex-wrap">
                        {Object.keys(tiers).map((tierName, index) => (
                           <TabsTrigger key={tierName} value={tierName} className="h-full py-1.5 text-xs leading-tight">Tier {index + 1}</TabsTrigger>
                        ))}
                    </TabsList>
                    {Object.entries(tiers).map(([tierName, tierRanks]) => (
                        <TabsContent key={tierName} value={tierName} className="mt-4">
                            <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 gap-4">
                                {tierRanks.map(rank => (
                                     <Dialog key={rank.name}>
                                        <DialogTrigger asChild>
                                             <Button variant="ghost" className="h-28 w-full p-2 flex flex-col items-center justify-center gap-2 rounded-md bg-muted/50 hover:bg-muted whitespace-normal text-center">
                                                <RankIcon rankName={rank.name} className="h-16 w-16 flex-shrink-0"/>
                                                <span className="text-xs text-center leading-tight">{rank.name}</span>
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent className="sm:max-w-md">
                                            <DialogHeader className="items-center text-center">
                                                <RankIcon rankName={rank.name} className="h-24 w-24 mb-4"/>
                                                <DialogTitle className="text-2xl font-headline text-primary">{rank.name}</DialogTitle>
                                                <DialogDescription className="text-lg font-mono">{rank.xp.toLocaleString()} XP Required</DialogDescription>
                                            </DialogHeader>
                                            <div className="text-center text-sm text-muted-foreground">
                                                <p className="font-bold">{getTierForRank(rank)}</p>
                                                <p>{tierDescriptions[getTierForRank(rank)]}</p>
                                            </div>
                                        </DialogContent>
                                    </Dialog>
                                ))}
                            </div>
                        </TabsContent>
                    ))}
                </Tabs>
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
